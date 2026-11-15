// =====================================================
// Excavation et Construction Paul — configuration
// =====================================================
window.SITE = {
    // ---- Connexion Supabase ----
    // Supabase > Project Settings > API : colle l'adresse du projet et la clé
    // publique (« publishable » ou « anon »). Cette clé peut être visible sans risque.
    // NE JAMAIS mettre ici la clé « secret » / « service_role ».
    "supabase": {
        "url": "https://supabase.lacroixvisual.ca",
        "key": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlIiwiaWF0IjoxNzkwOTIxMTgwLCJleHAiOjIxMDYyODExODB9.mQxVHEiSJdbpSMWX-MqoQOki7Ywa4CKT-t_Ouhad-Rc"
    },

    // ---- Contenu de départ ----
    // Affiché tant que rien n'a été enregistré depuis admin.html,
    // ou si Supabase ne répond pas. Ensuite, le contenu se modifie dans admin.html.
    "phone": "819 588-0851",
    "email": "leopoldlapointe@icloud.com",
    "region": "",
    "services": [
        {
            "title": "Excavation",
            "text": "Creusage et travaux d'excavation pour vos projets résidentiels."
        },
        {
            "title": "Aménagement paysager",
            "text": "Mise en forme, nivellement et finition de votre terrain."
        },
        {
            "title": "Drainage",
            "text": "Travaux de drainage pour protéger votre terrain et votre bâtiment."
        },
        {
            "title": "Drain de fondation",
            "text": "Installation et remplacement de drains de fondation."
        },
        {
            "title": "Transport de vrac",
            "text": "Livraison de terre, de sable, de gravier et de pierre."
        },
        {
            "title": "Murets et pavé",
            "text": "Construction de murets et pose de pavé."
        },
        {
            "title": "Chemins forestiers",
            "text": "Construction de chemins d'accès en milieu boisé."
        }
    ],
    "texts": {
        "heroLead": "Excavation, drainage, aménagement paysager et transport de vrac, du premier coup de pelle à la finition.",
        "intro": "Bienvenue chez Excavation et Construction Paul, une entreprise spécialisée en excavation et construction. Nous offrons des services fiables et de qualité pour les projets résidentiels. Grâce à notre équipement performant et notre souci du détail, nous réalisons chaque projet avec efficacité, précision et professionnalisme.",
        "about": "Notre priorité est de fournir un travail durable tout en offrant un service honnête et personnalisé à chacun de nos clients. Chaque terrain est différent : nous prenons le temps de bien comprendre votre projet avant de commencer les travaux."
    }
};
