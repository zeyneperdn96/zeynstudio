/* ========================================================================
   ZEYN WRAPPED 2026 — DATA
   Every word, link, image and number on the page comes from this file.
   The project manifest (sources, evidence, permissions, gaps) lives in
   wrapped/source/PROJECTS.md (local only, git-ignored).

   RULES THIS FILE FOLLOWS
   - Real work only. Every image is a real screenshot, render or project
     file. AI-assisted steps are labelled as such (see `process`).
   - No invented statistics. A number appears only if it can be checked
     (source noted next to it).
   - `cutoff` is the data cut-off date. 2026 is not over.
   - y2026: true only with evidence (repo creation date, first commit,
     file dates). Everything else is a career highlight.
   - Images: paths are relative to /wrapped/. `../assets/...` = main site.
   ======================================================================== */

window.WRAPPED = {
    meta: {
        title: 'ZEYN WRAPPED ’26',
        year: 2026,
        cutoff: '2026-12-03',
        name: 'Zeynep Erden',
        role: 'Multidisciplinary Designer & Creative Technologist',
        siteUrl: 'https://zeynstudio.com',
        wrappedUrl: 'https://zeynstudio.com/wrapped/'
    },

    links: {
        linkedin: 'https://www.linkedin.com/in/zynprdn/',
        portfolio: 'https://zeynstudio.com',
        cv: 'https://zeynstudio.com/?open=cv',
        email: null,                                    // public address → Contact becomes mailto:
        contact: 'https://zeynstudio.com/?open=zeynshat' // used for "Contact" while email is null
    },

    order: ['boot', 'cover', 'level', 'genres', 'hall', 'games', 'character', 'exhibit', 'cinema', 'tools',
            'whatif', 'bughunter', 'inventory', 'versions', 'personality', 'os', 'universe', 'next'],

    boot: {
        bios: [
            'ZEYN BIOS v26.0  (c) 2021-2026 zeynstudio',
            'CPU: CURIOSITY @ 5 YEARS ........ OK',
            'Detecting creative drives',
            '  A:  PRODUCT_DESIGN ............ OK',
            '  C:  UI_UX ..................... OK',
            '  D:  GAMES & 3D ................ OK',
            '  E:  AI_FILMS .................. OK',
            '  F:  CREATIVE_CODE ............. OK',
            'Loading year 2026 ...'
        ],
        headline: 'Your creative year is ready to be replayed.',
        cta: 'Press ENTER or tap to start'
    },

    /* Cover = the six windows of the year, each with real work inside */
    cover: {
        kicker: 'A personal creative year-in-review experience',
        title: ['ZEYN', 'WRAPPED', '’26'],
        subtitle: 'A year outside the default settings.',
        loading: 'Loading your year…',
        windows: [
            { file: 'ProductDesign.exe', label: 'Product design', img: 'assets/work/products/gusto-hero.jpg' },
            { file: 'UI-UX.exe', label: 'UI / UX', img: '../assets/projects/pockety/dashboard.png', fit: 'contain', bg: '#efeaff' },
            { file: 'Blender.exe', label: 'Blender renders', img: 'assets/work/3d/mr-street.jpg' },
            { file: 'GameIdeas.exe', label: 'Game ideas', img: 'assets/work/games/ninja-run-3d.jpg', pos: 'center 62%' },
            { file: 'CreativeTools.exe', label: 'Creative tools', img: 'assets/work/tools/mood-battery-dashboard.jpg', pos: 'left top' },
            { file: 'Portfolio.exe', label: 'Portfolio experiments', img: 'assets/shots/os-cinema.jpg', pos: 'left top' }
        ],
        cta: 'Start my Wrapped'
    },

    level: {
        kicker: 'ZEYN WRAPPED ’26',
        title: ['LEVEL 5', 'UNLOCKED'],
        line: '5 years in tech. Still curious. Still exploring.',
        // Source: Resume window (js/WindowTemplates.js). Start = 11/2021.
        xp: [
            { year: '2021', text: 'Graphic and social media design for restaurant brands.' },
            { year: '2022', text: 'Multi-brand content, menus and campaigns.' },
            { year: '2024', text: 'UI/UX Designer at CoTech, working on mobile interfaces and components.' },
            { year: '2025', text: 'Expanded into QA and product analysis.' },
            { year: '2026', text: 'Turned the portfolio into an operating system, made films and built game prototypes.' }
        ]
    },

    genres: {
        title: 'My Creative Genres',
        note: 'Unranked. No percentages. Nobody measured this year in minutes.',
        list: [
            { name: 'Product Design', tag: 'objects that solve a problem', color: 'blue' },
            { name: 'UI/UX Design', tag: 'flows, screens, systems', color: 'pink' },
            { name: 'Industrial Design', tag: 'Rhino, prototypes, materials', color: 'lime' },
            { name: 'AI Filmmaking', tag: 'short films & a cat sitcom', color: 'lavender' },
            { name: 'Creative Technology', tag: 'an OS as a portfolio', color: 'yellow' },
            { name: 'Creative Coding', tag: 'games and tools, built', color: 'cream' }
        ]
    },

    hall: {
        title: 'Project Hall of Fame',
        tape: 'Built in 2026 & career highlights',
        featured: {
            title: 'Ninja Path', kind: 'Playable prototype · Original game UI · Runner',
            img: 'assets/work/games/ninja-hub.jpg', pos: 'center 30%', y2026: true
        },
        selectedLabel: 'Selected projects',
        projects: [
            { title: 'Moodie', kind: 'Mobile app \u00b7 UI/UX design', img: '../assets/projects/moodie/dashboard.png', pos: 'center 20%', link: '../moodie-case-study.html' },
            { title: 'METBIC', kind: 'Industrial · Modular bike repair kit', img: 'assets/work/products/metbic-hero.jpg', link: '../?open=work' },
            { title: 'MarineSentry', kind: 'Industrial · Underwater drone', img: 'assets/work/products/marinesentry-hero.jpg' },
            { title: 'Maneki: Before Dawn', kind: '3D game prototype', img: 'assets/work/games/maneki-dawn.jpg', y2026: true },
            { title: 'Mood Battery Studio', kind: 'Creative tool · Dashboard', img: 'assets/work/tools/mood-battery-dashboard.jpg', pos: 'left top', y2026: true }
        ]
    },

    /* GAME LIBRARY — cartridges. `shots` are genuine screenshots. */
    games: {
        title: 'Game Library',
        kicker: 'Insert cartridge',
        carts: [
            {
                id: 'maneki', title: 'Maneki', label: 'Maneki: Before Dawn', genre: '3D stealth comedy', color: 'lavender', y2026: true,
                status: 'Playable prototype', tech: 'Three.js · Vite · Blender NPCs',
                text: 'A porcelain lucky cat can only move when nobody is looking. Get back to the pedestal before dawn.',
                video: 'assets/work/video/maneki.mp4', poster: 'assets/work/games/maneki-dawn.jpg',
                shots: ['assets/work/games/maneki-dawn.jpg', 'assets/work/games/maneki-panic.jpg', 'assets/work/games/maneki-street.jpg'],
                note: 'Independent concept prototype.'
            },
            {
                id: 'ninja', title: 'Ninja Path', label: 'Ninja Path', genre: 'Runner \u00b7 Game UI', color: 'pink', y2026: true,
                status: 'Playable prototype', tech: 'HTML canvas \u00b7 Three.js build', pos: 'center 32%',
                text: 'A calm, premium 3-lane runner: hub, gameplay, power-ups and a \u201cplating\u201d end screen instead of Game Over.',
                shots: ['assets/work/games/ninja-hub.jpg', 'assets/work/games/ninja-run-3d.jpg', 'assets/work/games/ninja-run-2d.jpg'],
                note: 'Concept project, not a released product.'
            },
            {
                id: 'love', title: 'LOVE.exe', label: 'LOVE.exe: Memories Not Found', genre: 'Personalised 3D gift game', color: 'yellow', y2026: true,
                status: 'Prototype + Studio panel', tech: 'Three.js · TypeScript',
                text: 'A small 3D game made for one couple: restore three lost memories, open the door, read the final message. Plus a studio to build each order.',
                video: 'assets/work/video/love.mp4', poster: 'assets/work/games/love-room.jpg',
                shots: ['assets/work/games/love-room.jpg', 'assets/work/games/love-final.jpg', 'assets/work/games/love-studio.jpg'],
                note: 'Shown with the fictional demo couple.'
            },
            {
                id: 'dq', title: 'Designer Quest', label: 'Designer Quest', genre: 'Pixel platformer', color: 'blue', y2026: true,
                status: 'Playable', tech: 'HTML canvas', link: '../designer-quest.html',
                text: 'A pixel platformer about levelling up a portfolio. Collect five skills, reach Project Unlocked.',
                video: 'assets/work/video/designer-quest.mp4', poster: 'assets/shots/designer-quest.jpg', shots: ['assets/shots/designer-quest.jpg']
            },
            {
                id: 'sol', title: 'Archive Solitaire', label: 'Archive Solitaire', genre: 'Card game', color: 'lime', y2026: true,
                status: 'Playable', tech: 'Vanilla JS', link: '../zeynep-archive-solitaire.html',
                text: 'Full Klondike solitaire built from a 20-card pixel archive, with WARM / COOL suits.',
                video: 'assets/work/video/solitaire.mp4', poster: 'assets/shots/solitaire.jpg', shots: ['assets/shots/solitaire.jpg']
            },
            {
                id: 'arcade', title: 'Games.exe', label: 'Games.exe', genre: 'Arcade suite', color: 'cream',
                status: 'Playable', tech: 'Vanilla JS', link: '../?open=games',
                text: 'Minesweeper, Snake, Tetris and Pong, written for the Zeyn XP desktop.',
                shots: ['assets/shots/os-games.jpg']
            }
        ]
    },

    /* CHARACTER LAB — Aiko. Each step says honestly how it was made. */
    character: {
        title: 'Character Lab',
        name: 'Aiko',
        role: 'Lead character · Ninja Path',
        steps: [
            { n: '01', title: 'Concept turnaround', tools: ['ChatGPT'], imgs: ['assets/work/aiko/concept-front.webp', 'assets/work/aiko/concept-side.webp', 'assets/work/aiko/concept-back.webp'] },
            { n: '02', title: '3D model', tools: ['Meshy', 'Blender'], imgs: ['assets/work/aiko/model-three-quarter.webp', 'assets/work/aiko/model-side.webp', 'assets/work/aiko/model-back.webp'] },
            { n: '03', title: 'Rig & run cycle', tools: ['Mixamo', 'Blender'], flip: ['assets/work/aiko/rig-run1.webp', 'assets/work/aiko/rig-run2.webp', 'assets/work/aiko/rig-run3.webp', 'assets/work/aiko/rig-run4.webp', 'assets/work/aiko/rig-run5.webp', 'assets/work/aiko/rig-run6.webp'] },
            { n: '04', title: '2D sprite run', tools: ['ChatGPT', 'Python'], flip: ['assets/work/aiko/sprite-run1.webp', 'assets/work/aiko/sprite-run2.webp', 'assets/work/aiko/sprite-run3.webp', 'assets/work/aiko/sprite-run4.webp', 'assets/work/aiko/sprite-run5.webp', 'assets/work/aiko/sprite-run6.webp'] },
            { n: '05', title: 'In engine', tools: ['Three.js'], imgs: ['assets/work/games/ninja-run-3d.jpg'] }
        ],
        hero: 'assets/work/aiko/model-front.webp',
        turntable: { dir: 'assets/work/aiko/spin/', frames: 36, hint: 'Drag to rotate · real Blender model' },
        cast: { title: 'Also in the cast', img: 'assets/work/3d/mr-characters.jpg', text: 'Midnight Ramen Characters: 8 rigged toy-style figures, modelled procedurally in Blender (Python).' }
    },

    /* INDUSTRIAL DESIGN EXHIBITION — portfolio presentations + 2026 Blender work */
    exhibit: {
        title: 'Objects With a Purpose',
        kicker: 'Industrial design exhibition',
        // Hero renders only. Annotated presentation sheets are left out on purpose.
        products: [
            { name: 'MarineSentry', type: 'Decision-support underwater drone', img: 'assets/work/products/marinesentry-hero.jpg' },
            { name: 'METBIC', type: 'Compact modular bike repair kit', img: 'assets/work/products/metbic-hero.jpg', alt: 'assets/work/products/metbic-render.jpg' },
            { name: 'GUSTO', type: 'Personal air & aroma device', img: 'assets/work/products/gusto-hero.jpg' },
            { name: 'WorkFlex', type: 'Adjustable worktable \u00b7 FuncArt system', img: 'assets/work/products/workflex.jpg' },
            { name: 'LiftRack', type: 'Drying rack \u00b7 FuncArt system', img: 'assets/work/products/liftrack.jpg' },
            { name: 'MobSit', type: 'Mobile seat \u00b7 FuncArt system', img: 'assets/work/products/mobsit.jpg' },
            { name: 'FIREBOX', type: 'Portable camp & cooking station', img: 'assets/work/products/firebox-hero.jpg' },
            { name: 'CoffeeForm', type: 'Laptop stand from coffee waste', img: 'assets/work/products/coffeeform-hero.jpg' },
            { name: 'Midnight Ramen', type: 'Game asset packs \u00b7 street, interior, food', img: 'assets/work/3d/mr-street.jpg', y2026: true, tag: '2026 \u00b7 Blender' },
            { name: 'System99 Retro Room', type: '90s computer room asset pack', img: 'assets/work/3d/s99-room.jpg', y2026: true, tag: '2026 \u00b7 Blender' },
            { name: '\u201cAre you sure?\u201d stand', type: '3D-printable phone stand', img: 'assets/work/3d/dialog-stand.jpg', y2026: true, tag: '2026 \u00b7 Blender' },
            { name: 'Ramen diorama', type: '1:50 printable diorama', img: 'assets/work/3d/mr-diorama.jpg', y2026: true, tag: '2026 \u00b7 Blender' },
            { name: 'Tiny Nostalgia keycaps', type: '3D-printable keycaps', img: 'assets/work/3d/keycaps.jpg', y2026: true, tag: '2026 \u00b7 Blender' },
            { name: 'Hot-shoe cover', type: 'Camera accessory \u00b7 sleeping cat', img: 'assets/work/3d/fuji-cat-cover.jpg', y2026: true, tag: '2026 \u00b7 Blender' }
        ]
    },

    cinema: {
        title: 'Worlds I Imagined',
        store: 'ZEYN VIDEO',
        slogan: 'Be kind, rewind.',
        tapes: [
            { id: 'bosphorus', title: 'A Cup of Bosphorus', shelf: 'DREAMS', color: 'pink', film: '../assets/cinema/films/a-cup-of-bosphorus.mp4', frames: 'a-cup-of-bosphorus', poster: '../assets/cinema/posters/a-cup-of-bosphorus-thumb.jpg', length: '0:40' },
            {
                id: 'ghibli-istanbul', title: 'Ghibli Istanbul', shelf: 'FAMILY', color: 'blue',
                film: '../assets/cinema/films/spirits-of-istanbul.mp4', frames: 'spirits-of-istanbul', poster: '../assets/cinema/posters/spirits-of-istanbul-thumb.jpg', real: 'Spirits of Istanbul', length: '0:53',
                note: 'Fan-made, non-commercial tribute. Not affiliated with or endorsed by Studio Ghibli.'
            },
            {
                id: 'pokemon-sivas', title: 'Pokémon in 1990s Sivas', shelf: 'NOSTALGIA', color: 'yellow',
                film: '../assets/cinema/films/sivas-1997.mp4', frames: 'sivas-1997', poster: '../assets/cinema/posters/sivas-1997-thumb.jpg', real: 'Sivas, 1997', length: '0:49',
                note: 'Fan-made, non-commercial tribute. Pokémon © Nintendo, Creatures Inc., GAME FREAK inc., The Pokémon Company.'
            },
            { id: 'bad-cat-1', title: 'Bad Cat', episode: 'Ep. 1: The Therapy Session', shelf: 'SITCOM', color: 'lime', film: '../assets/cinema/films/the-therapy-session.mp4', frames: 'the-therapy-session', poster: '../assets/cinema/posters/the-therapy-session-thumb.jpg', length: '0:28' },
            { id: 'bad-cat-2', title: 'Bad Cat', episode: 'Ep. 2: The Cat Chef', shelf: 'SITCOM', color: 'lime', film: '../assets/cinema/films/the-cat-chef.mp4', frames: 'the-cat-chef', poster: '../assets/cinema/posters/the-cat-chef-thumb.jpg', length: '0:27' },
            { id: 'bad-cat-3', title: 'Bad Cat', episode: 'Ep. 3: The Hacker Cat', shelf: 'SITCOM', color: 'lime', film: '../assets/cinema/films/the-hacker-cat.mp4', frames: 'the-hacker-cat', poster: '../assets/cinema/posters/the-hacker-cat-thumb.jpg', pos: '38% center', length: '0:30' }
        ],
        badCat: 'Bad Cat: one big grey cat, a 90s sitcom set, and a cat that always wins.'
    },

    /* SOFTWARE LIBRARY — things she built. Private repos: no link, screenshots only. */
    tools: {
        title: 'I Didn’t Just Use Tools. I Built Them.',
        kicker: 'Software I built, not software I use',
        apps: [
            {
                name: 'Mood Battery Studio', kind: 'Production dashboard', y2026: true, color: 'pink',
                img: 'assets/work/tools/mood-battery-dashboard.jpg', pos: 'left top', video: 'assets/work/video/mood-battery.mp4',
                what: 'Dashboard and pipeline for six battery-widget characters with seven moods each: asset cutting, phone preview, QA, export packages for Android and iPhone.',
                stack: 'React · Vite · Node scripts',
                extra: ['assets/work/tools/mb-sleepy-cat.webp', 'assets/work/tools/mb-moody-frog.webp', 'assets/work/tools/mb-honey-bear.webp', 'assets/work/tools/mb-dreamy-ghost.webp']
            },
            {
                name: 'Invitation Studio', kind: 'Video generator', y2026: true, color: 'yellow',
                img: 'assets/work/tools/invite-amalfi.jpg',
                what: 'A local studio that turns a couple’s details into an animated invitation video: pick a style, fill in, preview, render MP4.',
                stack: 'Remotion · Node',
                extra: ['assets/work/tools/invite-just-married.jpg', 'assets/work/tools/invite-once-upon.jpg', 'assets/work/tools/invite-theater.jpg']
            },
            {
                name: 'TwoFold', kind: 'Shared travel app', y2026: true, color: 'lime',
                img: '../assets/projects/twofold/home.png', fit: 'contain', bg: '#F7F6F2',
                what: 'A two-person travel planner: trips, discover, plan, money, packing. Live as a PWA.',
                stack: 'Vanilla JS · Supabase · Leaflet', link: '../twofold-case-study.html'
            },
            {
                name: 'Pusula', kind: 'Group travel planner', y2026: true, color: 'blue',
                img: 'assets/work/tools/pusula.jpg', fit: 'contain', bg: '#F5F4F1', video: 'assets/work/video/pusula.mp4',
                what: 'TwoFold rebuilt for groups of any size: invite links instead of passwords. Shown with local demo data.',
                stack: 'Vanilla JS · PWA'
            },
            {
                name: 'Zeyn Cinema', kind: 'Film player', y2026: true, color: 'lavender',
                img: 'assets/shots/os-cinema.jpg', pos: 'left top', video: 'assets/work/video/zeyn-cinema.mp4',
                what: 'A Windows Media Player-style window for six AI short films, with storyboards and a process viewer.',
                stack: 'Vanilla JS', link: '../?open=cinema'
            },
            {
                name: 'Archive.exe', kind: '3D card gallery', y2026: true, color: 'cream',
                img: 'assets/shots/os-archive.jpg', pos: 'left top', video: 'assets/work/video/archive.mp4',
                what: 'A cinematic card gallery engine: fan-out, waves, parallax and a separate mobile choreography.',
                stack: 'GSAP · CSS 3D', link: '../?open=archive'
            }
        ]
    },

    whatif: {
        title: 'Most Replayed Thought',
        big: 'What if…?',
        windows: [
            { q: 'What if my portfolio was an operating system?', a: 'It became Zeyn XP.', link: '../' },
            { q: 'What if a lucky cat could only move when nobody is looking?', a: 'It became Maneki: Before Dawn.', link: null },
            { q: 'What if the internet we grew up with came back?', a: 'You are inside the answer.', link: null }
        ]
    },

    bughunter: {
        title: 'Unexpected Side Quest',
        mode: 'Bug Hunter Mode: Activated.',
        since: 'Side quest since 2025',
        log: [
            'Write the test case before the bug writes itself.',
            'Reproduce it. Then reproduce it again on mobile.',
            'Web + Android + iOS flows, release after release.',
            'Report: steps, expected, actual, evidence.',
            'Read the product like a user, the data like an analyst.'
        ],
        lesson: 'A designer who tests ships calmer screens.'
    },

    /* Inventory per mockup: 10 skills + NOTES.LOG */
    inventory: {
        kicker: 'ZEYN WRAPPED ’26',
        title: ['My Creative', 'Inventory'],
        sub: 'Tap a skill. Open a world.',
        caption: 'Software I use. The tools I built are in chapter 10.',
        window: 'TOOLS INVENTORY.EXE',
        items: [
            { id: 'figma', name: 'Figma', icon: '../assets/icons/icon-figma.png', note: 'Mobile UI and design systems: Moodie, Pockety, TwoFold.' },
            { id: 'photoshop', name: 'Photoshop', icon: '../assets/icons/icon-photoshop.png', note: 'Social content and image craft for restaurant brands.' },
            { id: 'illustrator', name: 'Illustrator', icon: '../assets/icons/icon-illustrator.png', note: 'Menus, brand visuals and illustration work.' },
            { id: 'rhino', name: 'Rhino', icon: '../assets/icons/icon-rhino.png', note: 'Product modelling: METBIC, MarineSentry, FuncArt.' },
            { id: 'blender', name: 'Blender', icon: '../assets/icons/icon-blender.png', note: 'Product renders and game assets: Midnight Ramen, System99, Aiko clean-up.' },
            { id: '3dsmax', name: '3ds Max', icon: '../assets/icons/icon-3dsmax.png', note: '3D animation assets for ads and explainers.' },
            { id: 'aftereffects', name: 'After Effects', icon: '../assets/icons/icon-aftereffects.png', note: 'Motion graphics for brand content.' },
            { id: 'writing', name: 'Creative Writing', glyph: 'book', note: 'Film scenes, game premises and the words on this page.' },
            { id: 'prompt', name: 'Prompt Design', glyph: 'prompt', note: 'Zeyn Cinema films and 124 AI Visuals.' },
            { id: 'proto', name: 'Prototyping', glyph: 'layers', note: 'Portfolio interactions and experimental tools.' }
        ],
        // NOTES.LOG starts with these four (mockup order); tapping a skill pushes its note to the top
        startNotes: ['figma', 'blender', 'photoshop', 'proto']
        // 124 = entries in js/AiVisualsData.js
    },

    versions: {
        title: 'Just One More Version',
        question: 'My most replayed question:',
        word: 'Başka?',
        translate: '(Turkish for “anything else?”)',
        files: ['final.fig', 'final_v2.fig', 'final_final.fig', 'actually_final.fig', 'final_really_final.fig', 'final_FINAL_v3.fig', 'ok_this_one.fig', 'final_başka.fig', 'final_for_real_now.fig', 'final_2027.fig']
    },

    personality: {
        stamp: 'ZEYN WRAPPED ’26',
        kicker: 'Your personality',
        title: ['THE', 'NOSTALGIC', 'FUTURIST'],
        line: ['Inspired by the past.', 'Building for the future.'],
        traits: [
            { t: 'Collects old interfaces', i: 'floppy', c: 'lime' },
            { t: 'Builds coded prototypes', i: 'code', c: 'lav' },
            { t: 'Designs playful systems', i: 'spark', c: 'pink' },
            { t: 'Turns memories into new worlds', i: 'pad', c: 'sky' },
            { t: 'Explores tools across disciplines', i: 'layers', c: 'yel' }
        ]
    },

    os: {
        title: 'I Turned My Portfolio Into an OS',
        line: 'Zeyn XP is not a theme. Every icon opens real work.',
        shots: [
            { src: 'assets/shots/os-desktop.jpg', label: 'Desktop' },
            { src: 'assets/shots/os-cinema.jpg', label: 'Zeyn Cinema' },
            { src: 'assets/shots/os-archive.jpg', label: 'Archive.exe' },
            { src: 'assets/shots/os-paint.jpg', label: 'Paint' },
            { src: 'assets/shots/os-games.jpg', label: 'Games.exe' },
            { src: 'assets/shots/designer-quest.jpg', label: 'Designer Quest' }
        ],
        apps: [
            { name: 'Zeyn Cinema', icon: '../assets/icons/icon-cinema.svg', href: '../?open=cinema' },
            { name: 'Archive.exe', icon: '../assets/icons/icon-archive.png', href: '../?open=archive' },
            { name: 'Designer Quest', icon: '../assets/games/designer-quest/tiles/trophy.png', href: '../designer-quest.html' },
            { name: 'Solitaire', icon: '../assets/projects/zeynep-archive/thumbs/file-004.jpg', href: '../zeynep-archive-solitaire.html' },
            { name: 'Paint', icon: '../assets/icons/icon-paint.svg', href: '../?open=paint' },
            { name: 'Games', icon: '../assets/icons/icon-games.svg', href: '../?open=games' },
            { name: 'Zeyn Chat', icon: '../assets/icons/zeyn-chat-logo.png', href: '../?open=zeynshat' },
            { name: 'My Work', icon: '../assets/icons/my-project.png', href: '../?open=work' }
        ]
    },

    /* CREATIVE UNIVERSE — every image is real work */
    universe: {
        title: ['One curious mind.', 'Many creative worlds.'],
        line: 'From physical products to digital experiences, from game characters to creative tools, curiosity has always been my starting point.',
        portrait: { img: 'assets/work/zeyn-pixel.jpg', file: 'zeyn.exe', label: 'Pixel self-portrait' },
        wall: [
            ['assets/work/games/ninja-run-3d.jpg', 'assets/work/products/marinesentry-hero.jpg', '../assets/cinema/posters/spirits-of-istanbul-thumb.jpg', 'assets/work/tools/mood-battery-dashboard.jpg', 'assets/work/3d/s99-room.jpg', 'assets/work/products/workflex.jpg'],
            ['assets/work/games/maneki-panic.jpg', '../assets/projects/moodie/dashboard.png', 'assets/work/products/gusto-hero.jpg', 'assets/shots/os-desktop.jpg', '../assets/cinema/posters/the-hacker-cat-thumb.jpg', 'assets/work/3d/mr-food.jpg'],
            ['assets/work/games/love-room.jpg', 'assets/work/3d/mr-street.jpg', 'assets/work/tools/invite-amalfi.jpg', 'assets/work/products/metbic-hero.jpg', '../assets/cinema/posters/sivas-1997-thumb.jpg', 'assets/work/games/ninja-hub.jpg'],
            ['assets/shots/os-cinema.jpg', 'assets/work/3d/dialog-stand.jpg', 'assets/work/products/firebox-hero.jpg', '../assets/projects/pockety/dashboard.png', 'assets/work/3d/mr-characters.jpg', 'assets/shots/designer-quest.jpg']
        ],
        sign: 'Zeynep Erden \u00b7 Multidisciplinary Designer & Creative Technologist'
    },

    next: {
        file: '2027.exe',
        title: 'Installing the next chapter…',
        pct: 97,
        checks: ['New worlds', 'New challenges', 'New opportunities'],
        open: 'Open to creative projects, roles, and collaborations.',
        thanks: ['Thank you for being part of', 'ZEYN WRAPPED ’26'],
        sign: ['Zeynep Erden', 'Multidisciplinary Designer & Creative Technologist']
    }
};
