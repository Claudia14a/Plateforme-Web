import logging
import os

from django.conf import settings
from django.http import FileResponse, Http404
from django.utils import timezone
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import mixins, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.filters import OrderingFilter
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.response import Response

from candidatures.filters import CandidatureFilter
from candidatures.ia import IAErreur, analyser_et_enregistrer, ia_disponible
from candidatures.models import Candidature
from candidatures.serializers import (
    CandidatureCreateSerializer,
    CandidatureEtudiantSerializer,
    CandidatureRecueSerializer,
    DecisionSerializer,
    EvaluationSerializer,
)
from utilisateurs.permissions import IsEntreprise, IsEtudiant

logger = logging.getLogger(__name__)


class _TelechargementMixin:
  """Téléchargement sécurisé du CV et de la lettre : le queryset de la vue limite
  déjà l'accès au propriétaire (étudiant) ou à l'entreprise concernée."""

  def _envoyer_fichier(self, champ):
    candidature = self.get_object()
    fichier = getattr(candidature, champ)
    if not fichier:
      raise Http404
    try:
      flux = fichier.open('rb')
    except FileNotFoundError:
      raise Http404
    nom = f'{champ}_{candidature.etudiant.username}.pdf'
    return FileResponse(
        flux, as_attachment=True, filename=nom, content_type='application/pdf'
    )

  @action(detail=True, methods=['get'], url_path='cv')
  def cv(self, request, pk=None):
    return self._envoyer_fichier('cv')

  @action(detail=True, methods=['get'], url_path='lettre')
  def lettre(self, request, pk=None):
    return self._envoyer_fichier('lettre_motivation')


# --------------------------------------------------------------------------
# Espace étudiant : /api/candidatures/mes-candidatures/
# --------------------------------------------------------------------------

class MesCandidaturesViewSet(
    _TelechargementMixin,
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
  """Postuler, suivre ses candidatures (filtres ?statut= et ?categorie=), consulter l'historique
  et retirer une candidature encore en attente."""

  permission_classes = [permissions.IsAuthenticated, IsEtudiant]
  parser_classes = (MultiPartParser, FormParser)
  filter_backends = [DjangoFilterBackend, OrderingFilter]
  filterset_class = CandidatureFilter
  ordering_fields = ['date_candidature', 'statut']
  ordering = ['-date_candidature']

  def get_queryset(self):
    return (
        Candidature.objects.filter(etudiant=self.request.user)
        .select_related(
            'offre__entreprise__profil_entreprise', 'offre__categorie', 'convention', 'evaluation'
        )
        .order_by('-date_candidature')
    )

  def get_serializer_class(self):
    if self.action == 'create':
      return CandidatureCreateSerializer
    return CandidatureEtudiantSerializer

  def perform_create(self, serializer):
    serializer.save(etudiant=self.request.user)

  def perform_destroy(self, instance):
    if instance.statut != Candidature.Statut.EN_ATTENTE:
      raise ValidationError(
          'Seule une candidature en attente peut être retirée.'
      )
    instance.cv.delete(save=False)
    instance.lettre_motivation.delete(save=False)
    instance.delete()


# --------------------------------------------------------------------------
# Espace entreprise : /api/candidatures/recues/
# --------------------------------------------------------------------------

class CandidaturesRecuesViewSet(
    _TelechargementMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    viewsets.GenericViewSet,
):
  """Candidatures reçues sur les offres de l'entreprise connectée.
  Filtres : ?offre=<id>&statut=EN_ATTENTE|ACCEPTEE|REFUSEE&categorie=<id|slug>"""

  permission_classes = [permissions.IsAuthenticated, IsEntreprise]
  serializer_class = CandidatureRecueSerializer
  filter_backends = [DjangoFilterBackend, OrderingFilter]
  filterset_class = CandidatureFilter
  ordering_fields = ['date_candidature', 'statut']
  ordering = ['-date_candidature']

  def get_queryset(self):
    return (
        Candidature.objects.filter(offre__entreprise=self.request.user)
        .select_related(
            'etudiant__profil_etudiant', 'offre__categorie', 'evaluation', 'convention', 'analyse_ia'
        )
        .order_by('-date_candidature')
    )

  def _decider(self, request, nouveau_statut):
    candidature = self.get_object()
    if candidature.statut != Candidature.Statut.EN_ATTENTE:
      return Response(
          {'detail': 'Cette candidature a déjà été traitée.'},
          status=status.HTTP_409_CONFLICT,
      )
    donnees = DecisionSerializer(data=request.data)
    donnees.is_valid(raise_exception=True)
    candidature.statut = nouveau_statut
    candidature._acteur = request.user  # pour le journal d'audit (voir signals.py)
    candidature._date_debut_souhaitee = donnees.validated_data.get('date_debut')
    candidature.commentaire_entreprise = donnees.validated_data.get('commentaire', '')
    candidature.date_decision = timezone.now()
    candidature.save(update_fields=['statut', 'commentaire_entreprise', 'date_decision'])
    candidature.refresh_from_db()  # la convention vient d'être créée par le signal
    return Response(self.get_serializer(candidature).data)

  @action(detail=True, methods=['post'])
  def accepter(self, request, pk=None):
    """POST .../recues/<id>/accepter/  {"commentaire": "...", "date_debut": "AAAA-MM-JJ"} (tout est facultatif).
    La convention de stage est alors créée et remplie automatiquement."""
    return self._decider(request, Candidature.Statut.ACCEPTEE)

  @action(detail=True, methods=['post'])
  def refuser(self, request, pk=None):
    """POST .../recues/<id>/refuser/  {"commentaire": "motif"} (facultatif)"""
    return self._decider(request, Candidature.Statut.REFUSEE)

  @action(detail=True, methods=['get', 'post', 'put', 'patch'], url_path='evaluation')
  def evaluation(self, request, pk=None):
    """Évaluation du stagiaire (uniquement pour une candidature acceptée).
    GET : lire — POST : créer — PUT/PATCH : modifier."""
    candidature = self.get_object()
    existante = getattr(candidature, 'evaluation', None)

    if request.method == 'GET':
      if existante is None:
        return Response({'detail': "Aucune évaluation pour ce stagiaire."}, status=status.HTTP_404_NOT_FOUND)
      return Response(EvaluationSerializer(existante).data)

    if candidature.statut != Candidature.Statut.ACCEPTEE:
      return Response(
          {'detail': "Seul un stagiaire dont la candidature a été acceptée peut être évalué."},
          status=status.HTTP_400_BAD_REQUEST,
      )

    if request.method == 'POST':
      if existante is not None:
        return Response(
            {'detail': "Ce stagiaire est déjà évalué : utilisez PUT ou PATCH pour modifier."},
            status=status.HTTP_400_BAD_REQUEST,
        )
      serializer = EvaluationSerializer(data=request.data)
      serializer.is_valid(raise_exception=True)
      serializer.save(candidature=candidature)
      return Response(serializer.data, status=status.HTTP_201_CREATED)

    if existante is None:
      return Response({'detail': "Aucune évaluation à modifier : utilisez POST."}, status=status.HTTP_404_NOT_FOUND)
    serializer = EvaluationSerializer(
        existante, data=request.data, partial=request.method == 'PATCH'
    )
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)

  # ------------------------------------------------------------------
  # Analyse IA (Groq) : /api/candidatures/recues/analyser/ et .../suggestions/
  # ------------------------------------------------------------------

  def _offre_demandee(self, request):
    valeur = request.data.get('offre') or request.query_params.get('offre')
    if valeur in (None, ''):
      return None
    try:
      return int(valeur)
    except (TypeError, ValueError):
      raise ValidationError({'offre': "Identifiant d'offre invalide."})

  @action(detail=False, methods=['post'], url_path='analyser')
  def analyser(self, request):
    """POST .../recues/analyser/  {"offre": <id>, "force": false}  (tout est facultatif)
    Analyse par l'IA les candidatures EN ATTENTE pas encore analysées (ou toutes si force).
    Traite au plus IA_MAX_PAR_REQUETE candidatures par appel ; `restantes` indique s'il faut
    relancer."""
    if not ia_disponible():
      return Response(
          {'detail': "L'analyse IA n'est pas configurée (GROQ_API_KEY manquante)."},
          status=status.HTTP_503_SERVICE_UNAVAILABLE,
      )
    queryset = self.get_queryset().filter(statut=Candidature.Statut.EN_ATTENTE)
    offre_id = self._offre_demandee(request)
    if offre_id is not None:
      queryset = queryset.filter(offre_id=offre_id)
    if str(request.data.get('force', '')).lower() not in ('true', '1'):
      queryset = queryset.filter(analyse_ia__isnull=True)

    maximum = getattr(settings, 'IA_MAX_PAR_REQUETE', 10)
    a_traiter = list(queryset.select_related('offre', 'etudiant__profil_etudiant')[:maximum + 1])
    restantes = max(0, len(a_traiter) - maximum)
    lot = a_traiter[:maximum]
    maximum_traite = len(lot)
    analysees, echecs, erreur = 0, 0, ''
    for candidature in lot:
      try:
        analyser_et_enregistrer(candidature)
        analysees += 1
      except IAErreur as e:
        echecs += 1
        erreur = str(e)
        logger.warning('Analyse IA impossible (candidature %s) : %s', candidature.pk, e)
        break  # quota ou panne : inutile d'insister sur les suivantes
    return Response({
        'analysees': analysees,
        'echecs': echecs,
        'restantes': restantes + (maximum_traite - analysees - echecs),
        'detail': erreur,
    })

  @action(detail=False, methods=['get'], url_path='suggestions')
  def suggestions(self, request):
    """GET .../recues/suggestions/?offre=<id>&limit=20
    Meilleurs profils par offre (candidatures en attente analysées), triés par score IA
    décroissant. `limit` = nombre maximum de profils renvoyés par offre (1 à 50, défaut 20)."""
    try:
      limite = max(1, min(50, int(request.query_params.get('limit', 20))))
    except ValueError:
      limite = 20
    queryset = self.get_queryset().filter(statut=Candidature.Statut.EN_ATTENTE)
    offre_id = self._offre_demandee(request)
    if offre_id is not None:
      queryset = queryset.filter(offre_id=offre_id)

    groupes = {}
    for cand in queryset:
      groupe = groupes.setdefault(cand.offre_id, {
          'offre_id': cand.offre_id,
          'offre_titre': cand.offre.titre,
          'total': 0,
          'analysees': 0,
          'candidats': [],
          'scores': [],
      })
      groupe['total'] += 1
      analyse = getattr(cand, 'analyse_ia', None)
      if analyse:
        groupe['analysees'] += 1
        groupe['candidats'].append(cand)
        groupe['scores'].append(analyse.score)

    resultat = []
    for groupe in groupes.values():
      candidats = groupe.pop('candidats')
      scores = groupe.pop('scores')
      # Meilleur score d'abord ; à score égal, la candidature la plus ancienne passe devant
      meilleurs = sorted(candidats, key=lambda c: (-c.analyse_ia.score, c.date_candidature))
      donnees = CandidatureRecueSerializer(
          meilleurs[:limite], many=True, context=self.get_serializer_context()
      ).data
      groupe['candidats'] = [{'rang': i, **d} for i, d in enumerate(donnees, start=1)]
      groupe['meilleur_score'] = max(scores) if scores else None
      groupe['score_moyen'] = round(sum(scores) / len(scores)) if scores else None
      resultat.append(groupe)
    resultat.sort(key=lambda g: g['total'], reverse=True)
    return Response({'ia_disponible': ia_disponible(), 'offres': resultat})