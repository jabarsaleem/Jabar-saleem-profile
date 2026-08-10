document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // 1. MOBILE NAVIGATION TOGGLE
    // ==========================================
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    const header = document.querySelector('.header');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('open');
            const isOpen = navMenu.classList.contains('open');
            navToggle.innerHTML = `<i data-lucide="${isOpen ? 'x' : 'menu'}"></i>`;
            lucide.createIcons();
        });

        // Close menu when clicking a link
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('open');
                navToggle.innerHTML = '<i data-lucide="menu"></i>';
                lucide.createIcons();
            });
        });
    }

    // ==========================================
    // THEME TOGGLE (LIGHT / DARK MODE)
    // ==========================================
    const themeToggleBtn = document.getElementById('theme-toggle');
    const htmlEl = document.documentElement;

    function applyTheme(theme) {
        const isLight = theme === 'light';
        if (isLight) {
            htmlEl.setAttribute('data-theme', 'light');
        } else {
            htmlEl.removeAttribute('data-theme');
        }
        if (themeToggleBtn) {
            themeToggleBtn.innerHTML = `<i data-lucide="${isLight ? 'moon' : 'sun'}" id="theme-icon"></i>`;
            lucide.createIcons();
        }
    }

    // Apply saved theme on load (default to dark)
    const savedTheme = localStorage.getItem('theme') || 'dark';
    applyTheme(savedTheme);

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = htmlEl.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';

            // Spin animation
            themeToggleBtn.classList.add('spinning');
            setTimeout(() => themeToggleBtn.classList.remove('spinning'), 400);

            localStorage.setItem('theme', newTheme);
            applyTheme(newTheme);
        });
    }

    // ==========================================
    // 2. HEADER SCROLL & SCROLL SPY ACTIVE LINKS
    // ==========================================
    const sections = document.querySelectorAll('section');
    
    window.addEventListener('scroll', () => {
        // Sticky Header Class
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        // Scroll Spy active navigation link
        let currentSectionId = '';
        const scrollPosition = window.scrollY + 200; // Offset for triggers

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            if (scrollPosition >= sectionTop && scrollPosition < (sectionTop + sectionHeight)) {
                currentSectionId = section.getAttribute('id');
            }
        });

        if (currentSectionId) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${currentSectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });

    // ==========================================
    // 3. DASHBOARD TABS SWITCHING
    // ==========================================
    const tabs = document.querySelectorAll('.dash-tab');
    const panes = document.querySelectorAll('.dash-pane');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetPaneId = `pane-${tab.getAttribute('data-tab')}`;
            
            // Remove active classes
            tabs.forEach(t => t.classList.remove('active'));
            panes.forEach(p => p.classList.remove('active'));
            
            // Add active class to clicked tab and corresponding pane
            tab.classList.add('active');
            const targetPane = document.getElementById(targetPaneId);
            if (targetPane) {
                targetPane.classList.add('active');
            }
        });
    });

    // ==========================================
    // 4. ROADMAP / GANTT INTERACTIVE TOOLTIP
    // ==========================================
    const ganttBars = document.querySelectorAll('.g-bar');
    const tooltipTitle = document.getElementById('tooltip-title');
    const tooltipDesc = document.getElementById('tooltip-desc');

    if (tooltipTitle && tooltipDesc) {
        ganttBars.forEach(bar => {
            const showTooltip = () => {
                const title = bar.parentElement.previousElementSibling.textContent;
                const scopeDetails = bar.getAttribute('data-scope');
                
                tooltipTitle.textContent = title;
                tooltipDesc.textContent = scopeDetails;
            };

            bar.addEventListener('mouseenter', showTooltip);
            bar.addEventListener('click', showTooltip); // Accessibility for touch devices
        });
    }

    // ==========================================
    // 5. METHODOLOGY ENGINE PARAMETERS MATCHING
    // ==========================================
    const selectorOptionGroups = document.querySelectorAll('.selector-btn-group');
    const methodologyName = document.getElementById('methodology-name');
    const methodologyExplanation = document.getElementById('methodology-explanation');
    const speedIndicator = document.getElementById('speed-indicator');
    const riskIndicator = document.getElementById('risk-indicator');

    const rules = {
        'highly-dynamic-ultra-fast-low': {
            name: 'Lean Kanban / Continuous Delivery',
            desc: 'Optimized for high-speed continuous pipelines. Perfect for customer feedback loops, web apps, or fast SaaS rollouts without strict compliance limits.',
            speed: 'Ultra High (Daily)',
            risk: 'Medium (High adaptability)'
        },
        'highly-dynamic-ultra-fast-high': {
            name: 'Compliant Agile Scrum (DevSecOps Focus)',
            desc: 'Balances fluid specifications with regulatory safety. Injects compliance automated checks inside the sprint lifecycle.',
            speed: 'Medium-High',
            risk: 'Low-Medium'
        },
        'highly-dynamic-scheduled-low': {
            name: 'Agile Scrum Framework',
            desc: 'Standard bi-weekly iterations focusing on release planning, retrospectives, and velocity metrics to deliver predictable feature increments.',
            speed: 'Medium (Bi-Weekly)',
            risk: 'Low-Medium'
        },
        'highly-dynamic-scheduled-high': {
            name: 'Scaled Agile Framework (SAFe)',
            desc: 'Orchestrates multiple scrum teams aligned on standard intervals. Ideal for highly complex products with strict compliance audit schedules.',
            speed: 'Medium (Quarterly PIs)',
            risk: 'Low'
        },
        'fixed-ultra-fast-low': {
            name: 'Scrumban Hybrid',
            desc: 'Leverages fixed specs but schedules releases continuously. Teams pull structured backlog items onto Kanban boards for immediate deployment.',
            speed: 'High',
            risk: 'Low'
        },
        'fixed-ultra-fast-high': {
            name: 'Phased Agile / Hybrid Delivery',
            desc: 'Fixed scope is built inside iterative agile sprints but audited extensively prior to deployment, combining structure with swift engineering cycles.',
            speed: 'Medium',
            risk: 'Low'
        },
        'fixed-scheduled-low': {
            name: 'Phased Waterfall / Gantt Strategy',
            desc: 'Traditional project pathing where requirements are fully locked. Optimal for static projects with minimal scope churn.',
            speed: 'Structured (Milestone)',
            risk: 'Medium (Re-work is costly)'
        },
        'fixed-scheduled-high': {
            name: 'Traditional Waterfall with PMO Governance',
            desc: 'Highly regulated environments (e.g. medical, aerospace). Demands rigorous change control, extensive documentation, and fixed gates.',
            speed: 'Strict Milestones',
            risk: 'Very Low (Highly Predictable)'
        }
    };

    function updateMethodology() {
        if (!methodologyName || !methodologyExplanation) return;
        const selections = {};
        selectorOptionGroups.forEach(group => {
            const param = group.getAttribute('data-param');
            const activeOpt = group.querySelector('.selector-option.active');
            if (activeOpt) {
                selections[param] = activeOpt.getAttribute('data-val');
            }
        });

        const key = `${selections.scope}-${selections.speed}-${selections.compliance}`;
        const matched = rules[key];

        if (matched) {
            methodologyName.textContent = matched.name;
            methodologyExplanation.textContent = matched.desc;
            speedIndicator.textContent = matched.speed;
            riskIndicator.textContent = matched.risk;
        }
    }

    selectorOptionGroups.forEach(group => {
        const options = group.querySelectorAll('.selector-option');
        options.forEach(opt => {
            opt.addEventListener('click', () => {
                options.forEach(o => o.classList.remove('active'));
                opt.classList.add('active');
                updateMethodology();
            });
        });
    });

    updateMethodology();

    // ==========================================
    // 6. CONTACT FORM VALIDATION & GMAIL SMTP SUBMISSION (WITH ATTACHMENT)
    // ==========================================
    const contactForm = document.getElementById('contact-form');
    const submitBtn = document.getElementById('submit-btn');
    const formSuccess = document.getElementById('form-success');
    const successCloseBtn = document.getElementById('success-close-btn');

    const nameInput = document.getElementById('form-name');
    const emailInput = document.getElementById('form-email');
    const messageInput = document.getElementById('form-message');

    // Attachment DOM elements
    const attachmentInput = document.getElementById('form-attachment');
    const fileDropZone = document.getElementById('file-drop-zone');
    const fileTitleText = document.getElementById('file-title-text');
    const fileSubtitleText = document.getElementById('file-subtitle-text');
    const fileBoxIcon = document.getElementById('file-box-icon');
    const fileRemoveBtn = document.getElementById('file-remove-btn');
    const attachmentError = document.getElementById('attachment-error');
    const attachmentGroup = document.getElementById('attachment-input-group');

    const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB Limit

    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    function checkInputValidity(input, validationFn = null) {
        if (!input) return false;
        const group = input.closest('.input-group');
        let isValid = false;

        if (validationFn) {
            isValid = validationFn(input.value.trim());
        } else {
            isValid = input.value.trim() !== '';
        }

        if (group) {
            if (isValid) {
                group.classList.remove('invalid');
            } else {
                group.classList.add('invalid');
            }
        }

        return isValid;
    }

    // Attachment validation & preview handler
    function handleFileSelection(file) {
        if (!file) {
            resetAttachmentUI();
            return true;
        }

        const isImage = file.type.startsWith('image/') || /\.(png|jpg|jpeg|gif|webp|svg)$/i.test(file.name);
        const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);

        // Check file type
        if (!isImage && !isPdf) {
            if (attachmentGroup) attachmentGroup.classList.add('invalid');
            if (attachmentError) attachmentError.textContent = 'Invalid file format. Only images and PDF files are allowed.';
            resetAttachmentUI(false);
            return false;
        }

        // Check file size (Max 10MB)
        if (file.size > MAX_FILE_SIZE_BYTES) {
            const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
            if (attachmentGroup) attachmentGroup.classList.add('invalid');
            if (attachmentError) attachmentError.textContent = `File size (${sizeMB} MB) exceeds the 10MB limit.`;
            resetAttachmentUI(false);
            return false;
        }

        // Valid File -> Update UI state
        if (attachmentGroup) attachmentGroup.classList.remove('invalid');
        if (fileDropZone) fileDropZone.classList.add('has-file');

        const sizeFormatted = (file.size / (1024 * 1024)).toFixed(2);
        if (fileTitleText) fileTitleText.textContent = file.name;
        if (fileSubtitleText) fileSubtitleText.textContent = `${sizeFormatted} MB • Ready to attach`;

        // Update icon according to file type
        if (fileBoxIcon) {
            const iconName = isPdf ? 'file-text' : 'image';
            fileBoxIcon.setAttribute('data-lucide', iconName);
            lucide.createIcons();
        }

        if (fileRemoveBtn) fileRemoveBtn.style.display = 'flex';
        return true;
    }

    function resetAttachmentUI(clearInput = true) {
        if (clearInput && attachmentInput) {
            attachmentInput.value = '';
        }
        if (fileDropZone) fileDropZone.classList.remove('has-file');
        if (fileTitleText) fileTitleText.textContent = 'Click or drag file to attach';
        if (fileSubtitleText) fileSubtitleText.textContent = 'Images (PNG, JPG, SVG) or PDF up to 10MB';
        if (fileBoxIcon) {
            fileBoxIcon.setAttribute('data-lucide', 'paperclip');
            lucide.createIcons();
        }
        if (fileRemoveBtn) fileRemoveBtn.style.display = 'none';
    }

    if (attachmentInput) {
        attachmentInput.addEventListener('change', (e) => {
            const file = e.target.files && e.target.files[0];
            handleFileSelection(file);
        });
    }

    if (fileRemoveBtn) {
        fileRemoveBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (attachmentGroup) attachmentGroup.classList.remove('invalid');
            resetAttachmentUI(true);
        });
    }

    // Drag and Drop handling
    if (fileDropZone) {
        ['dragenter', 'dragover'].forEach(eventName => {
            fileDropZone.addEventListener(eventName, (e) => {
                e.preventDefault();
                e.stopPropagation();
                fileDropZone.classList.add('drag-over');
            }, false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            fileDropZone.addEventListener(eventName, (e) => {
                e.preventDefault();
                e.stopPropagation();
                fileDropZone.classList.remove('drag-over');
            }, false);
        });

        fileDropZone.addEventListener('drop', (e) => {
            const dt = e.dataTransfer;
            const files = dt.files;
            if (files && files.length > 0) {
                if (attachmentInput) {
                    attachmentInput.files = files;
                }
                handleFileSelection(files[0]);
            }
        });
    }

    if (nameInput) {
        nameInput.addEventListener('input', () => {
            if (nameInput.value.trim() !== '') {
                const group = nameInput.closest('.input-group');
                if (group) group.classList.remove('invalid');
            }
        });
    }

    if (emailInput) {
        emailInput.addEventListener('input', () => {
            if (validateEmail(emailInput.value.trim())) {
                const group = emailInput.closest('.input-group');
                if (group) group.classList.remove('invalid');
            }
        });
    }

    if (messageInput) {
        messageInput.addEventListener('input', () => {
            if (messageInput.value.trim() !== '') {
                const group = messageInput.closest('.input-group');
                if (group) group.classList.remove('invalid');
            }
        });
    }

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Run validation checks
            const isNameValid = checkInputValidity(nameInput);
            const isEmailValid = checkInputValidity(emailInput, validateEmail);
            const isMessageValid = checkInputValidity(messageInput);

            // Attachment validation
            let isAttachmentValid = true;
            const file = attachmentInput && attachmentInput.files && attachmentInput.files[0];
            if (file) {
                isAttachmentValid = handleFileSelection(file);
            }

            if (isNameValid && isEmailValid && isMessageValid && isAttachmentValid) {
                // Set button loading state
                submitBtn.disabled = true;
                submitBtn.innerHTML = 'Sending via Gmail SMTP... <i data-lucide="loader" class="spinner icon-sm"></i>';
                lucide.createIcons();

                // Build FormData object to handle file upload
                const bodyFormData = new FormData();
                bodyFormData.append('name', nameInput.value.trim());
                bodyFormData.append('email', emailInput.value.trim());
                bodyFormData.append('message', messageInput.value.trim());
                if (file) {
                    bodyFormData.append('attachment', file);
                }

                try {
                    // Determine endpoint URL (supports separate backend server or relative endpoint)
                    const baseUrl = (typeof window !== 'undefined' && window.API_BASE_URL) 
                        ? window.API_BASE_URL.replace(/\/$/, '') 
                        : '';
                    const endpoint = `${baseUrl}/api/contact`;

                    // Send multipart message to Gmail SMTP server endpoint
                    const response = await fetch(endpoint, {
                        method: 'POST',
                        body: bodyFormData
                    });

                    const contentType = response.headers.get('content-type') || '';
                    let data = {};

                    if (contentType.includes('application/json')) {
                        data = await response.json();
                    } else {
                        const rawText = await response.text();
                        console.error('Server returned non-JSON response:', rawText);
                        data = { 
                            success: false, 
                            error: `Server endpoint returned HTTP ${response.status} instead of API response. If deploying on a static host, ensure your Node backend URL is set.`,
                            help: `Response snippet: ${rawText.substring(0, 150)}`
                        };
                    }

                    if (response.ok && data.success) {
                        // SUCCESS: show overlay, reset form & attachment UI
                        formSuccess.classList.add('show');
                        contactForm.reset();
                        resetAttachmentUI(true);
                        submitBtn.disabled = false;
                        submitBtn.innerHTML = 'Send Message <i data-lucide="send"></i>';
                        lucide.createIcons();
                    } else {
                        // Backend returned an error message
                        console.error('SMTP Submission Error:', data);
                        submitBtn.disabled = false;
                        submitBtn.innerHTML = 'Send Message <i data-lucide="send"></i>';
                        lucide.createIcons();

                        const errorMsg = data.error || 'Failed to send email.';
                        const helpMsg = data.help ? `\n\nNote: ${data.help}` : '';
                        alert(`❌ Gmail SMTP Error:\n${errorMsg}${helpMsg}`);
                    }
                } catch (err) {
                    console.warn('Backend API endpoint error during upload:', err);

                    // Fallback to EmailJS if server endpoint is not accessible (Text only fallback)
                    if (typeof emailjs !== 'undefined' && window.EMAILJS_PUBLIC_KEY) {
                        emailjs.send('service_xr6o3d7', 'template_83if99a', {
                            from_name: nameInput.value.trim(),
                            reply_to: emailInput.value.trim(),
                            message: messageInput.value.trim() + (file ? `\n\n[Attached File: ${file.name} - ${(file.size/(1024*1024)).toFixed(2)}MB]` : '')
                        }).then(() => {
                            formSuccess.classList.add('show');
                            contactForm.reset();
                            resetAttachmentUI(true);
                            submitBtn.disabled = false;
                            submitBtn.innerHTML = 'Send Message <i data-lucide="send"></i>';
                            lucide.createIcons();
                        }).catch((ejsError) => {
                            submitBtn.disabled = false;
                            submitBtn.innerHTML = 'Send Message <i data-lucide="send"></i>';
                            lucide.createIcons();
                            alert(`❌ Submission Error: Could not connect to server.\n${ejsError?.text || ejsError?.message || ejsError}`);
                        });
                    } else {
                        submitBtn.disabled = false;
                        submitBtn.innerHTML = 'Send Message <i data-lucide="send"></i>';
                        lucide.createIcons();
                        alert(`❌ Server Error: Could not connect to contact API endpoint (${err.message}). Please ensure your server is running and Environment Variables are configured on your hosting platform.`);
                    }
                }
            }
        });
    }

    if (successCloseBtn) {
        successCloseBtn.addEventListener('click', () => {
            formSuccess.classList.remove('show');
        });
    }
});
