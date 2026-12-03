"""Analyse des candidatures par l'IA (Groq).

Pour chaque candidature, l'IA compare le profil du candidat (formation, niveau, compétences,
message, texte du CV) aux exigences de l'offre et renvoie un score de 0 à 100 avec ses
justifications. Le résultat est enregistré (modèle AnalyseIA) : Groq n'est donc appelé qu'une
fois par candidature, jamais à chaque actualisation du dashboard.

Confidentialité : le nom, l'e-mail et le téléphone du candidat ne sont JAMAIS envoyés à Groq.

Réglages (settings.py / .env) :
  GROQ_API_KEY    = config('GROQ_API_KEY', default='')
  GROQ_MODEL      = config('GROQ_MODEL', default='openai/gpt-oss-120b')   # facultatif
  GROQ_TIMEOUT    = 30                          # secondes, facultatif
  GROQ_TENTATIVES = 2                           # nombre d'essais en cas de coupure réseau
  IA_ANALYSE_AUTO = True                        # analyser dès qu'une candidature arrive
"""
import http.client
import json
import logging
import time
import urllib.error
import urllib.request

from django.conf import settings

logger = logging.getLogger(__name__)

GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
GROQ_MODELE_PAR_DEFAUT = 'openai/gpt-oss-120b'
CV_MAX_CARACTERES = 4000  # limite le texte du CV envoyé (coût et quota)

SYSTEM_PROMPT = (
    "Tu es un recruteur expert en stages. Tu évalues l'adéquation entre UN candidat et UNE offre "
    "de stage. Base-toi uniquement sur les informations fournies, sans rien inventer. "
    "Ne tiens compte ni du sexe, ni de l'origine, ni de l'âge, ni de la nationalité. "
    "Réponds UNIQUEMENT avec un objet JSON de la forme : "
    '{"score": <entier 0-100>, "resume": "<2 phrases maximum>", '
    '"points_forts": ["..."], "points_manquants": ["..."], '
    '"competences_correspondantes": ["..."]}. '
    "Barème : 80-100 = très bon profil, 60-79 = bon profil, 40-59 = moyen, 0-39 = faible. "
    "Tout en français."
)


class IAErreur(Exception):
    """Erreur d'appel à Groq (clé absente, quota, réseau, réponse invalide)."""


def ia_disponible():
    return bool(getattr(settings, 'GROQ_API_KEY', ''))


def _texte_cv(candidature):
    """Texte du CV (PDF). Renvoie '' si pypdf est absent ou si le PDF est une image scannée."""
    try:
        from pypdf import PdfReader
    except ImportError:
        logger.warning("pypdf n'est pas installé : le texte du CV n'est pas envoyé à l'IA.")
        return ''
    try:
        with candidature.cv.open('rb') as f:
            lecteur = PdfReader(f)
            texte = ' '.join((page.extract_text() or '') for page in lecteur.pages[:5])
    except Exception:
        logger.exception('Lecture du CV impossible (candidature %s)', candidature.pk)
        return ''
    return ' '.join(texte.split())[:CV_MAX_CARACTERES]


def _construire_message(candidature):
    offre = candidature.offre
    profil = getattr(candidature.etudiant, 'profil_etudiant', None)
    donnees = {
        'offre': {
            'titre': offre.titre,
            'domaine': offre.domaine,
            'duree_mois': offre.duree_mois,
            'competences_requises': offre.competences_requises,
            'description': offre.description[:2000],
        },
        'candidat': {  # volontairement anonymisé
            'formation': getattr(profil, 'formation', None),
            'niveau_etudes': getattr(profil, 'niveau_etudes', None),
            'competences': getattr(profil, 'competences', None),
            'message_de_candidature': candidature.message[:1000],
            'texte_du_cv': _texte_cv(candidature) or 'non lisible',
        },
    }
    return json.dumps(donnees, ensure_ascii=False)


def _message_erreur_groq(e):
    """Extrait le message d'erreur renvoyé par Groq dans le corps de la réponse."""
    try:
        corps = json.loads(e.read().decode('utf-8'))
        return str(corps.get('error', {}).get('message', ''))[:300]
    except Exception:
        return ''


def _appeler_groq(message_utilisateur):
    cle = getattr(settings, 'GROQ_API_KEY', '')
    if not cle:
        raise IAErreur("GROQ_API_KEY n'est pas configurée.")

    modele = getattr(settings, 'GROQ_MODEL', GROQ_MODELE_PAR_DEFAUT)
    corps = {
        'model': modele,
        'temperature': 0.2,
        'response_format': {'type': 'json_object'},
        'messages': [
            {'role': 'system', 'content': SYSTEM_PROMPT},
            {'role': 'user', 'content': message_utilisateur},
        ],
    }
    donnees = json.dumps(corps).encode('utf-8')
    timeout = getattr(settings, 'GROQ_TIMEOUT', 30)
    tentatives = max(1, getattr(settings, 'GROQ_TENTATIVES', 2))

    derniere_erreur = None
    for essai in range(1, tentatives + 1):
        requete = urllib.request.Request(
            GROQ_URL,
            data=donnees,
            headers={
                'Authorization': f'Bearer {cle}',
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                # Certains pare-feu bloquent le User-Agent par défaut "Python-urllib"
                'User-Agent': 'plateforme-stages/1.0',
            },
            method='POST',
        )
        try:
            with urllib.request.urlopen(requete, timeout=timeout) as rep:
                return json.loads(rep.read().decode('utf-8'))

        # HTTPError doit être capturée AVANT URLError/OSError (c'en est une sous-classe)
        except urllib.error.HTTPError as e:
            detail = _message_erreur_groq(e)
            logger.warning('Groq HTTP %s (modèle %s) : %s', e.code, modele, detail)
            if e.code == 429:
                raise IAErreur('Quota Groq atteint : réessayez dans une minute.') from e
            if e.code in (401, 403):
                raise IAErreur('Clé Groq refusée : vérifiez GROQ_API_KEY.') from e
            if e.code == 404:
                raise IAErreur(
                    f"Modèle Groq « {modele} » introuvable ou arrêté. "
                    "Changez GROQ_MODEL dans le .env (voir console.groq.com/docs/models)."
                ) from e
            if e.code >= 500:
                derniere_erreur = e  # panne temporaire côté Groq : on retente
            else:
                raise IAErreur(f'Groq a répondu avec une erreur {e.code} : {detail}') from e

        except json.JSONDecodeError as e:
            raise IAErreur('Réponse de Groq illisible.') from e

        # RemoteDisconnected, ConnectionResetError, timeouts, DNS, SSL... (tous des OSError)
        except (OSError, http.client.HTTPException) as e:
            derniere_erreur = e

        logger.warning('Appel Groq échoué (essai %s/%s) : %s', essai, tentatives, derniere_erreur)
        if essai < tentatives:
            time.sleep(1.5 * essai)

    raise IAErreur(
        "Connexion à Groq impossible (le serveur a coupé la connexion). "
        "Vérifiez votre connexion Internet, un éventuel VPN/proxy, puis réessayez."
    ) from derniere_erreur


def _liste(valeur, maximum=6):
    if not isinstance(valeur, list):
        return []
    return [str(v).strip()[:200] for v in valeur if str(v).strip()][:maximum]


def analyser_candidature(candidature):
    """Appelle Groq et renvoie un dict prêt à être enregistré dans AnalyseIA."""
    reponse = _appeler_groq(_construire_message(candidature))
    try:
        resultat = json.loads(reponse['choices'][0]['message']['content'])
        score = int(round(float(resultat['score'])))
    except (KeyError, IndexError, TypeError, ValueError, json.JSONDecodeError) as e:
        raise IAErreur("Réponse de l'IA illisible.") from e
    return {
        'score': max(0, min(100, score)),  # garde-fou : toujours entre 0 et 100
        'resume': str(resultat.get('resume', ''))[:600],
        'points_forts': _liste(resultat.get('points_forts')),
        'points_manquants': _liste(resultat.get('points_manquants')),
        'competences_correspondantes': _liste(resultat.get('competences_correspondantes'), 10),
        'modele': reponse.get('model', ''),
    }


def analyser_et_enregistrer(candidature):
    """Analyse (ou ré-analyse) une candidature et enregistre le résultat."""
    from candidatures.models import AnalyseIA

    donnees = analyser_candidature(candidature)
    analyse, _ = AnalyseIA.objects.update_or_create(candidature=candidature, defaults=donnees)
    return analyse