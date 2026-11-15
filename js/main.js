// =====================================================
// Contenu du site
// 1. On affiche tout de suite le contenu de départ (js/config.js),
//    ou la dernière version déjà vue par ce visiteur.
// 2. On demande ensuite la version à jour à Supabase (modifiée dans admin.html).
// =====================================================
const DEFAULTS = window.SITE || {};
const SUPABASE = DEFAULTS.supabase || {};
const COMPANY = 'Excavation et Construction Paul';
const CACHE_KEY = 'siteContent';

const BASE_TITLE = document.title;
const META_DESCRIPTIONS = Array.from(
    document.querySelectorAll('meta[name="description"], meta[property="og:description"]')
).map((el) => ({ el: el, base: el.content }));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

const form = document.getElementById('quoteForm');
const formPending = document.getElementById('formPending');
const formThanks = document.getElementById('formThanks');
const justSent = new URLSearchParams(window.location.search).get('envoye') === '1';

// ---------- Apparition au défilement ----------
let revealObserver = null;
if ('IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });
    window.siteReady = true;
} else {
    document.documentElement.classList.remove('js');
}

function observeReveals() {
    if (!revealObserver) return;
    document.querySelectorAll('.reveal:not(.is-visible)').forEach((el) => revealObserver.observe(el));
}

function setPhoto(el, property, url) {
    if (!el) return;
    const value = String(url || '').trim();
    if (/^https:\/\/[^\s"'\\()]+$/.test(value)) el.style.setProperty(property, 'url("' + value + '")');
    else el.style.removeProperty(property);
}

// ---------- Affichage du contenu (peut être rappelé plusieurs fois) ----------
function applyContent(site) {
    const get = (key) => String(site[key] || '').trim();
    const phone = get('phone');
    const email = get('email');
    const region = get('region');

    // Coordonnées : [data-site] reçoit la valeur, [data-needs] est masqué si elle est vide
    document.querySelectorAll('[data-needs]').forEach((el) => {
        el.hidden = !get(el.dataset.needs);
    });

    document.querySelectorAll('[data-site]').forEach((el) => {
        const key = el.dataset.site;
        const value = get(key);
        el.textContent = value;
        if (el.tagName === 'A') {
            if (key === 'phone' && value) el.href = 'tel:' + value.replace(/[^\d+]/g, '');
            if (key === 'email' && value) el.href = 'mailto:' + value;
        }
    });

    document.querySelectorAll('[data-site-href="phone"]').forEach((el) => {
        if (phone) el.href = 'tel:' + phone.replace(/[^\d+]/g, '');
    });
    document.documentElement.classList.toggle('has-callbar', Boolean(phone));

    // Services
    const services = (Array.isArray(site.services) ? site.services : [])
        .map((s) => ({ title: String((s && s.title) || '').trim(), text: String((s && s.text) || '').trim() }))
        .filter((s) => s.title);

    if (services.length) {
        const grid = document.getElementById('serviceGrid');
        if (grid) {
            grid.innerHTML = services.map((s, i) => (
                '<li class="service-card reveal">' +
                '<span class="service-num">' + String(i + 1).padStart(2, '0') + '</span>' +
                '<h3>' + esc(s.title) + '</h3>' +
                (s.text ? '<p>' + esc(s.text) + '</p>' : '') +
                '</li>'
            )).join('');
        }

        const select = document.getElementById('service');
        if (select) {
            const chosen = select.value;
            select.innerHTML = '<option value="">Choisir…</option>' +
                services.map((s) => '<option>' + esc(s.title) + '</option>').join('') +
                '<option>Autre</option>';
            select.value = chosen;
            if (select.selectedIndex < 0) select.selectedIndex = 0;
        }

        const footerServices = document.getElementById('footerServices');
        if (footerServices) {
            footerServices.innerHTML = services.map((s) => '<li>' + esc(s.title) + '</li>').join('');
        }
    }

    // Textes
    const texts = site.texts || {};
    document.querySelectorAll('[data-text]').forEach((el) => {
        const value = String(texts[el.dataset.text] || '').trim();
        if (value) el.innerHTML = esc(value).split(COMPANY).join('<strong>' + COMPANY + '</strong>');
    });

    // Photos envoyées depuis admin.html (sinon, celles du dossier images/)
    const images = site.images || {};
    setPhoto(document.querySelector('.hero'), '--hero-img', images.hero);
    setPhoto(document.querySelector('.about-media'), '--about-img', images.about);

    // Référencement local : région dans le titre et la description + fiche d'entreprise
    document.title = region ? BASE_TITLE + ' | Excavation — ' + region : BASE_TITLE;
    META_DESCRIPTIONS.forEach((meta) => {
        meta.el.content = region ? meta.base + ' Région desservie : ' + region + '.' : meta.base;
    });

    const oldLd = document.getElementById('ldBusiness');
    if (oldLd) oldLd.remove();
    if (phone || region) {
        const business = {
            '@context': 'https://schema.org',
            '@type': 'GeneralContractor',
            name: COMPANY,
            description: 'Excavation et construction résidentielle' +
                (services.length ? ' : ' + services.map((s) => s.title.toLowerCase()).join(', ') : '') + '.'
        };
        if (phone) business.telephone = phone;
        if (email) business.email = email;
        if (region) business.areaServed = region;
        if (window.location.protocol.startsWith('http')) business.url = window.location.origin + window.location.pathname;

        const ld = document.createElement('script');
        ld.type = 'application/ld+json';
        ld.id = 'ldBusiness';
        ld.textContent = JSON.stringify(business);
        document.head.appendChild(ld);
    }

    // Formulaire de soumission (FormSubmit) : actif seulement si un courriel est configuré
    if (form) {
        if (email) form.action = 'https://formsubmit.co/' + encodeURIComponent(email);
        form.hidden = !email || justSent;
        if (formPending) formPending.hidden = Boolean(email) || justSent;
        if (formThanks) formThanks.hidden = !justSent;
    }

    observeReveals();
}

// ---------- Formulaire : réglages faits une seule fois ----------
if (form) {
    // Page de retour après l'envoi (fonctionne une fois le site en ligne)
    const next = document.getElementById('formNext');
    if (next && window.location.protocol.startsWith('http')) {
        const url = new URL(window.location.href);
        url.search = '?envoye=1';
        url.hash = 'contact';
        next.value = url.toString();
    } else if (next) {
        next.remove();
    }

    form.addEventListener('submit', () => {
        const button = form.querySelector('button[type="submit"]');
        if (button) {
            button.disabled = true;
            button.textContent = 'Envoi…';
        }
    });
}

// ---------- Chargement du contenu ----------
const withDefaults = (data) => Object.assign({}, DEFAULTS, data);
const isContent = (data) => data && typeof data === 'object' && !Array.isArray(data) && Object.keys(data).length > 0;

let cachedJson = null;
try { cachedJson = localStorage.getItem(CACHE_KEY); } catch (e) { /* stockage indisponible */ }

let cached = null;
try { cached = cachedJson ? JSON.parse(cachedJson) : null; } catch (e) { cached = null; }

const supabaseUrl = String(SUPABASE.url || '').trim().replace(/\/+$/, '');
const supabaseKey = String(SUPABASE.key || '').trim();
const online = Boolean(supabaseUrl && supabaseKey);

applyContent(online && isContent(cached) ? withDefaults(cached) : DEFAULTS);

if (online) {
    fetch(supabaseUrl + '/rest/v1/paul_site_content?id=eq.1&select=data', { headers: { apikey: supabaseKey } })
        .then((response) => (response.ok ? response.json() : Promise.reject(new Error('HTTP ' + response.status))))
        .then((rows) => {
            const data = rows && rows[0] && rows[0].data;
            if (!isContent(data)) return;
            const json = JSON.stringify(data);
            if (json === cachedJson) return;
            applyContent(withDefaults(data));
            try { localStorage.setItem(CACHE_KEY, json); } catch (e) { /* stockage indisponible */ }
        })
        .catch(() => { /* Supabase injoignable : on garde le contenu déjà affiché */ });
}

// =====================================================
// En-tête : transparent sur la photo, plein une fois qu'on défile
// =====================================================
const header = document.getElementById('header');
const onScroll = () => header.classList.toggle('is-solid', window.scrollY > 40);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

// =====================================================
// Menu mobile
// =====================================================
const menuToggle = document.getElementById('menuToggle');
const nav = document.getElementById('nav');

const setMenu = (open) => {
    header.classList.toggle('menu-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
};

menuToggle.addEventListener('click', () => setMenu(!header.classList.contains('menu-open')));
nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

// Année du pied de page
const year = document.getElementById('year');
if (year) year.textContent = String(new Date().getFullYear());
