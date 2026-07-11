
    document.addEventListener('DOMContentLoaded', () => {
        const track = document.getElementById('slider-track');
        const slides = document.querySelectorAll('.slide');
        const menuBtn = document.getElementById('menu-btn');
        const menuOverlay = document.getElementById('menu-overlay');
        const menuContainer = document.getElementById('menu-items-container');
        const paginationContainer = document.getElementById('pagination');
        const hamburgerIcon = document.getElementById('hamburger-icon');
        const closeIcon = document.getElementById('close-icon');
        const swipeHint = document.getElementById('swipe-hint');
        
        const totalSlides = slides.length;
        let currentIndex = 0;
        let isDragging = false;
        let startPos = 0;
        let currentTranslate = 0;
        let prevTranslate = 0;
        let animationID;

        // --- 1. INITIALISATION ---
        // Définir la largeur de la piste en fonction du nombre de slides
        track.style.width = `${totalSlides * 100}vw`;

        // Générer le menu et la pagination
        slides.forEach((slide, index) => {
            // Créer le lien du menu
            const title = slide.getAttribute('data-title');
            const menuItem = document.createElement('div');
            menuItem.className = 'menu-item';
            menuItem.innerText = `${index + 1}. ${title}`;
            menuItem.addEventListener('click', () => {
                goToSlide(index);
                toggleMenu();
            });
            menuContainer.appendChild(menuItem);

            // Créer le point de pagination
            const dot = document.createElement('div');
            dot.className = `w-2 h-2 rounded-full transition-all duration-300 pointer-events-auto cursor-pointer ${index === 0 ? 'bg-mercato-blue w-6' : 'bg-gray-300'}`;
            dot.addEventListener('click', () => goToSlide(index));
            paginationContainer.appendChild(dot);
        });

        const menuItems = document.querySelectorAll('.menu-item');
        const dots = paginationContainer.children;
        
        // Mettre à jour l'état initial
        updateUI();

        // --- 2. LOGIQUE DU MENU HAMBURGER ---
        let menuOpen = false;
        function toggleMenu() {
            menuOpen = !menuOpen;
            if (menuOpen) {
                menuOverlay.classList.add('open');
                hamburgerIcon.classList.add('hidden');
                closeIcon.classList.remove('hidden');
            } else {
                menuOverlay.classList.remove('open');
                hamburgerIcon.classList.remove('hidden');
                closeIcon.classList.add('hidden');
            }
        }
        menuBtn.addEventListener('click', toggleMenu);

        // --- 3. LOGIQUE DE NAVIGATION DES SLIDES ---
        function goToSlide(index) {
            // Limites
            if (index < 0) index = 0;
            if (index > totalSlides - 1) index = totalSlides - 1;
            
            currentIndex = index;
            currentTranslate = currentIndex * -window.innerWidth;
            prevTranslate = currentTranslate;
            
            setSliderPosition();
            updateUI();
            
            // Cacher l'astuce après la première action
            if(swipeHint && !swipeHint.classList.contains('hidden')) {
                swipeHint.style.opacity = '0';
                setTimeout(() => swipeHint.classList.add('hidden'), 1000);
            }
        }

        function updateUI() {
            // Mettre à jour les classes actives sur les slides pour l'animation CSS (zoom/opacité)
            slides.forEach((slide, i) => {
                if (i === currentIndex) {
                    slide.classList.add('active');
                } else {
                    slide.classList.remove('active');
                }
            });

            // Mettre à jour la pagination
            Array.from(dots).forEach((dot, i) => {
                if (i === currentIndex) {
                    dot.className = 'w-6 h-2 rounded-full bg-mercato-blue transition-all duration-300 pointer-events-auto cursor-pointer';
                } else {
                    dot.className = 'w-2 h-2 rounded-full bg-gray-300 transition-all duration-300 pointer-events-auto cursor-pointer';
                }
            });

            // Mettre à jour le menu actif
            menuItems.forEach((item, i) => {
                if (i === currentIndex) {
                    item.classList.add('active-link');
                } else {
                    item.classList.remove('active-link');
                }
            });
            
            // Animation spéciale pour le bloc 7
            const currentSlideElement = slides[currentIndex];
            const titleH1 = currentSlideElement.querySelector('h1.animate-fade-in');
            if(titleH1) {
                // Relancer l'animation
                titleH1.style.animation = 'none';
                titleH1.offsetHeight; /* trigger reflow */
                titleH1.style.animation = null;
                titleH1.style.animation = 'fadeIn 1.5s forwards ease-in-out';
            }
        }

        // --- 4. GESTION DES EVENEMENTS TACTILES ET SOURIS (SWIPE) ---
        function getPositionX(event) {
            return event.type.includes('mouse') ? event.pageX : event.touches[0].clientX;
        }

        function touchStart(index) {
            return function(event) {
                // Ne pas démarrer le drag si on clique sur un lien ou un bouton
                if (event.target.closest('button, a')) return;
                
                isDragging = true;
                startPos = getPositionX(event);
                
                // Désactiver la transition pendant le drag pour un suivi au doigt
                track.style.transition = 'none';
                
                // Cacher l'astuce
                if(swipeHint) swipeHint.style.opacity = '0';
            }
        }

        function touchMove(event) {
            if (!isDragging) return;
            const currentPosition = getPositionX(event);
            const diff = currentPosition - startPos;
            
            // Ajouter une résistance aux bords (si on tire au-delà du premier ou dernier slide)
            if ((currentIndex === 0 && diff > 0) || (currentIndex === totalSlides - 1 && diff < 0)) {
                currentTranslate = prevTranslate + diff * 0.2; // 20% de la force
            } else {
                currentTranslate = prevTranslate + diff;
            }
            
            setSliderPosition();
        }

        function touchEnd() {
            if (!isDragging) return;
            isDragging = false;
            
            // Réactiver la transition pour l'alignement (snap)
            track.style.transition = 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)';
            
            const movedBy = currentTranslate - prevTranslate;
            
            // Seuil de swipe (déplacement d'au moins 20% de l'écran pour changer)
            const threshold = window.innerWidth * 0.2;
            
            if (movedBy < -threshold && currentIndex < totalSlides - 1) {
                currentIndex += 1;
            } else if (movedBy > threshold && currentIndex > 0) {
                currentIndex -= 1;
            }
            
            goToSlide(currentIndex);
        }

        function setSliderPosition() {
            track.style.transform = `translateX(${currentTranslate}px)`;
        }

        // Attacher les événements à la piste
        track.addEventListener('touchstart', touchStart(currentIndex), {passive: true});
        track.addEventListener('touchmove', touchMove, {passive: true});
        track.addEventListener('touchend', touchEnd);

        // Support souris pour desktop
        track.addEventListener('mousedown', touchStart(currentIndex));
        track.addEventListener('mousemove', touchMove);
        track.addEventListener('mouseup', touchEnd);
        track.addEventListener('mouseleave', () => {
            if (isDragging) touchEnd();
        });
        
        // Empêcher la sélection de texte pendant le drag
        track.addEventListener('dragstart', (e) => e.preventDefault());

        // --- 5. SUPPORT CLAVIER ---
        document.addEventListener('keydown', (e) => {
            if (menuOpen) return; // Désactiver si le menu est ouvert
            if (e.key === 'ArrowRight') {
                goToSlide(currentIndex + 1);
            } else if (e.key === 'ArrowLeft') {
                goToSlide(currentIndex - 1);
            }
        });

        // Gérer le redimensionnement de la fenêtre pour recalculer les positions
        window.addEventListener('resize', () => {
            // Remettre la bonne position sans transition
            track.style.transition = 'none';
            goToSlide(currentIndex);
            // Remettre la transition après un court délai
            setTimeout(() => {
                track.style.transition = 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)';
            }, 50);
        });
    });