# Intégration IA (Groq) — mise en place

1. `pip install pypdf` (lecture du texte des CV ; sans lui l'IA n'analyse que le profil + le message).
2. `settings.py` :
   ```python
   GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "")
   GROQ_MODEL = "llama-3.3-70b-versatile"   # facultatif
   IA_ANALYSE_AUTO = True                   # analyse dès qu'une candidature arrive
   IA_MAX_PAR_REQUETE = 10                  # candidatures analysées par clic
   ```
   Clé gratuite : console.groq.com → API Keys. Ne la mettez jamais dans le code ni dans React.
3. Copiez les fichiers de `backend/candidatures/` (models, serializers, views, signals, admin, ia, migrations/0002).
4. `python manage.py migrate`
5. `services/endpoints.js` : ajoutez les 2 lignes de `endpoints.snippet.js` dans `ENDPOINTS.candidatures`.
6. Copiez `SuggestionsIA.jsx` et `DashboardEntreprise.jsx` dans `components/dashboard/` (ou votre dossier actuel) ; collez `ia.css` à la fin de `styles/Dashboard.css`.
