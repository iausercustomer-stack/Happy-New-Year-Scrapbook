/* ==========================================================================
           Editable Scrapbook Data Configuration
           ========================================================================== */
        const ASSET_PATHS =
        {
            heroBw: "assets/photos/hero-polaroid.jpg",
            cafe: "assets/photos/cafe-date.jpg",
            blossoms: "assets/photos/spring-blossoms.jpg",
            beach: "assets/photos/summer-beach.jpg",
            rain: "assets/photos/rainy-umbrella.jpg",
            autumn: "assets/photos/autumn-picnic.jpg",
            lights: "assets/photos/winter-lights.jpg",
            strawberry: "assets/stickers/strawberry.png",
            pinkHeart: "assets/stickers/pink-heart-daisy.png",
            ginghamBow: "assets/stickers/gingham-bow.png"
        };

        const DEFAULT_SCRAPBOOK_DATA =
        {
            heroLine1: "HAPPY",
            heroLine2: "NEW YEAR",
            heroPhoto: ASSET_PATHS.heroBw,
            songTitle: "Saiyaara Full Song | Ahaan Panday, Aneet Padda | Tanishk...",
            songPosterLabel: "SAIYAARA FULL SONG",
            youtubeVideoId: "BSJa1UytM8w",
            wrapUpTitle: "2026 WRAP UP",
            closingQuote: "“Here’s to another year of us, and a lifetime of choosing each other.”",
            months:
            [
                {
                    name: "January",
                    photo: ASSET_PATHS.cafe,
                    note: "We entered 2026 with no idea how beautiful this year would become. Little did we know, we'd make a thousand memories and find a thousand more reasons to love each other.",
                    deco: "none",
                    tape: true
                },
                {
                    name: "February",
                    photo: ASSET_PATHS.lights,
                    note: "February came with its little surprises, endless conversations, silly smiles, and moments that reminded us why we chose each other. Somehow, loving you started feeling even more special.",
                    deco: "heart",
                    tape: false
                },
                {
                    name: "March",
                    photo: ASSET_PATHS.blossoms,
                    note: "By March, we had created our own little world—filled with late-night talks, inside jokes, and those tiny moments that nobody else would ever understand.",
                    deco: "strawberry",
                    tape: true
                },
                {
                    name: "April",
                    photo: ASSET_PATHS.cafe,
                    note: "April wasn't just about the happy moments. We had our disagreements, misunderstandings, and difficult days. But even then, we kept finding our way back to each other.",
                    deco: "none",
                    tape: false
                },
                {
                    name: "May",
                    photo: ASSET_PATHS.beach,
                    note: "May felt like golden hour stretched across the whole month—warm breezes, barefoot walks, and that quiet peace I only ever feel beside you.",
                    deco: "none",
                    tape: true
                },
                {
                    name: "June",
                    photo: ASSET_PATHS.blossoms,
                    note: "By June, even the simplest afternoons felt worth keeping. Shared coffees, spontaneous detours, and laughing until our cheeks hurt.",
                    deco: "none",
                    tape: false
                },
                {
                    name: "July",
                    photo: ASSET_PATHS.rain,
                    note: "As July arrived, we weren't just making memories anymore. We were learning each other, understanding each other's silence, accepting imperfections, and falling even deeper.",
                    deco: "none",
                    tape: true
                },
                {
                    name: "August",
                    photo: ASSET_PATHS.beach,
                    note: "August brought its own kind of magic. Every hug felt warmer, every goodbye felt harder, and every little conversation made me realize how much you meant to me.",
                    deco: "none",
                    tape: false
                },
                {
                    name: "September",
                    photo: ASSET_PATHS.autumn,
                    note: "Somewhere along the way, you became my comfort person, the one I wanted to tell everything to, the person behind my favorite notification.",
                    deco: "none",
                    tape: true
                },
                {
                    name: "October",
                    photo: ASSET_PATHS.rain,
                    note: "October made me realize that it's never just the big moments. It's your voice, your smile, your random texts, your hugs, and all the little things I adore.",
                    deco: "gingham-bow",
                    tape: false
                },
                {
                    name: "November",
                    photo: ASSET_PATHS.autumn,
                    note: "November arrived, and suddenly we were looking back at everything. How far we'd come, how much we'd experienced, and how lucky we were to still have each other.",
                    deco: "nov-heart",
                    tape: true
                },
                {
                    name: "December",
                    photo: ASSET_PATHS.lights,
                    note: "And here we are, at the end of 2026. Twelve months, countless memories, a few tears, endless laughter, and one person I'd choose all over again.",
                    deco: "none",
                    tape: true
                }
            ],
            clusterPhotos:
            [
                ASSET_PATHS.cafe,
                ASSET_PATHS.heroBw,
                ASSET_PATHS.blossoms,
                ASSET_PATHS.beach,
                ASSET_PATHS.lights
            ]
        };

        /* ==========================================================================
           Application State & Persistence
           ========================================================================== */
        const STORAGE_KEY = "new_year_2026_scrapbook_state_v4";
        let state = cloneData(DEFAULT_SCRAPBOOK_DATA);
        let revealObserver = null;

        let isMusicPlaying = false;
        let audioCtx = null;
        let musicIntervalId = null;
        let hasCustomAudio = false;
        let noteStep = 0;

        function cloneData(obj)
        {
            return JSON.parse(JSON.stringify(obj));
        }

        function loadSavedState()
        {
            try
            {
                const raw = localStorage.getItem(STORAGE_KEY);
                if (raw)
                {
                    const parsed = JSON.parse(raw);
                    if (parsed && Array.isArray(parsed.months) && parsed.months.length === 12)
                    {
                        state = parsed;
                    }
                }
            }
            catch (err)
            {
                /* Ignore storage errors */
            }
        }

        function persistState()
        {
            try
            {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
            }
            catch (err)
            {
                /* Keep in memory if quota exceeded */
            }
        }

        function extractYouTubeId(input)
        {
            const trimmed = (input || "").trim();
            if (!trimmed)
            {
                return "";
            }
            const match = trimmed.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/);
            if (match && match[1])
            {
                return match[1];
            }
            if (/^[A-Za-z0-9_-]{11}$/.test(trimmed))
            {
                return trimmed;
            }
            return "";
        }

        /* ==========================================================================
           Toast Helper
           ========================================================================== */
        let toastTimer = null;

        function showToast(message)
        {
            const banner = document.getElementById("toastBanner");
            if (!banner)
            {
                return;
            }
            banner.textContent = message;
            banner.classList.add("is-visible");
            clearTimeout(toastTimer);
            toastTimer = setTimeout(function ()
            {
                banner.classList.remove("is-visible");
            }, 2400);
        }

        /* ==========================================================================
           Render Functions
           ========================================================================== */
        function renderHeroAndHeadings()
        {
            document.getElementById("heroLine1Display").textContent = state.heroLine1;
            document.getElementById("heroLine2Display").textContent = state.heroLine2;
            document.getElementById("heroPhotoImg").src = state.heroPhoto;
            document.getElementById("wrapUpHeadingDisplay").textContent = state.wrapUpTitle;
            document.getElementById("ytTitleDisplay").textContent = state.songTitle;
            document.getElementById("ytPosterLabelDisplay").textContent = state.songPosterLabel;
        }

        function createDecoMarkup(decoType)
        {
            if (decoType === "gingham-bow")
            {
                return '<img class="month-sticker-deco month-sticker-gingham-bow" src="' + ASSET_PATHS.ginghamBow + '" alt="" aria-hidden="true" />';
            }
            if (decoType === "nov-heart")
            {
                return '<img class="month-sticker-deco month-sticker-nov-heart" src="' + ASSET_PATHS.pinkHeart + '" alt="" aria-hidden="true" />';
            }
            if (decoType === "strawberry")
            {
                return '<img class="month-sticker-deco month-sticker-strawberry" src="' + ASSET_PATHS.strawberry + '" alt="" aria-hidden="true" />';
            }
            if (decoType === "heart")
            {
                return '<img class="month-sticker-deco month-sticker-heart-pin" src="' + ASSET_PATHS.pinkHeart + '" alt="" aria-hidden="true" />';
            }
            return "";
        }

        function renderTimeline()
        {
            const container = document.getElementById("monthsContainer");
            container.innerHTML = "";

            state.months.forEach(function (month, index)
            {
                const isEven = (index % 2 === 1);
                const row = document.createElement("article");
                row.className = "month-row" + (isEven ? " is-even" : "");
                row.id = "month-" + month.name.toLowerCase();
                row.dataset.monthIndex = String(index);

                const photoCol = document.createElement("div");
                photoCol.className = "month-photo-col";

                const heading = document.createElement("h3");
                heading.className = "month-label";
                heading.textContent = month.name;

                const card = document.createElement("div");
                card.className = "month-photo-card";
                card.setAttribute("role", "button");
                card.setAttribute("tabindex", "0");
                card.setAttribute("aria-label", "View " + month.name + " memory photo");

                if (month.tape)
                {
                    const tape = document.createElement("div");
                    tape.className = "month-tape-strip";
                    tape.setAttribute("aria-hidden", "true");
                    card.appendChild(tape);
                }

                const img = document.createElement("img");
                img.className = "month-photo-img";
                img.src = month.photo;
                img.alt = month.name + " memory";
                img.loading = "lazy";

                card.appendChild(img);

                if (month.deco && month.deco !== "none")
                {
                    card.insertAdjacentHTML("beforeend", createDecoMarkup(month.deco));
                }

                card.addEventListener("click", function ()
                {
                    openLightbox(month.photo, month.name + " 2026", month.note);
                });

                card.addEventListener("keydown", function (evt)
                {
                    if (evt.key === "Enter" || evt.key === " ")
                    {
                        evt.preventDefault();
                        openLightbox(month.photo, month.name + " 2026", month.note);
                    }
                });

                photoCol.appendChild(heading);
                photoCol.appendChild(card);

                const textCol = document.createElement("div");
                textCol.className = "month-text-col";

                const noteP = document.createElement("p");
                noteP.className = "month-note";
                noteP.textContent = month.note;

                textCol.appendChild(noteP);

                row.appendChild(photoCol);
                row.appendChild(textCol);
                container.appendChild(row);
            });

            setupScrollReveal();
        }

        function renderClosingCluster()
        {
            const stage = document.getElementById("heartClusterStage");
            stage.innerHTML = "";

            for (let i = 0; i < 3; i += 1)
            {
                stage.appendChild(createClusterCard(state.clusterPhotos[i], i, "cluster-slot-" + i));
            }

            const quoteEl = document.createElement("p");
            quoteEl.id = "closingQuoteDisplay";
            quoteEl.className = "closing-quote-center";
            quoteEl.textContent = state.closingQuote;
            stage.appendChild(quoteEl);

            const bottomPair = document.createElement("div");
            bottomPair.className = "cluster-bottom-pair";
            for (let j = 3; j < 5; j += 1)
            {
                bottomPair.appendChild(createClusterCard(state.clusterPhotos[j], j, "cluster-slot-" + j));
            }
            stage.appendChild(bottomPair);
        }

        function createClusterCard(photoSrc, index, slotClass)
        {
            const card = document.createElement("div");
            card.className = "cluster-photo-card " + slotClass;
            card.setAttribute("role", "button");
            card.setAttribute("tabindex", "0");
            card.setAttribute("aria-label", "View closing collage photo " + (index + 1));

            const tape = document.createElement("div");
            tape.className = "month-tape-strip";
            tape.setAttribute("aria-hidden", "true");
            card.appendChild(tape);

            const img = document.createElement("img");
            img.className = "cluster-photo-img";
            img.src = photoSrc;
            img.alt = "Closing memory " + (index + 1);
            img.loading = "lazy";

            card.appendChild(img);

            card.addEventListener("click", function ()
            {
                openLightbox(photoSrc, "Forever Memory #" + (index + 1), state.closingQuote);
            });

            card.addEventListener("keydown", function (evt)
            {
                if (evt.key === "Enter" || evt.key === " ")
                {
                    evt.preventDefault();
                    openLightbox(photoSrc, "Forever Memory #" + (index + 1), state.closingQuote);
                }
            });

            return card;
        }

        function setupScrollReveal()
        {
            if (revealObserver)
            {
                revealObserver.disconnect();
            }

            const rows = document.querySelectorAll(".month-row");
            if (!("IntersectionObserver" in window))
            {
                rows.forEach(function (row)
                {
                    row.classList.add("is-visible");
                });
                return;
            }

            revealObserver = new IntersectionObserver(function (entries)
            {
                entries.forEach(function (entry)
                {
                    if (entry.isIntersecting)
                    {
                        entry.target.classList.add("is-visible");
                        revealObserver.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -24px 0px"
            });

            rows.forEach(function (row)
            {
                revealObserver.observe(row);
            });
        }

        /* ==========================================================================
           YouTube Embed Activation & Ambient Music Box
           ========================================================================== */
        const MELODY_NOTES = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.00, 698.46, 493.88, 587.33, 783.99, 587.33, 523.25, 659.25, 783.99, 1046.50];

        function activateYouTubePlayer()
        {
            const wrap = document.getElementById("ytIframeWrap");
            const frame = document.getElementById("ytEmbedFrame");
            const vinyl = document.getElementById("vinylRecordImg");
            const vidId = state.youtubeVideoId || "BSJa1UytM8w";

            frame.src = "https://www.youtube.com/embed/" + encodeURIComponent(vidId) + "?autoplay=1&rel=0";
            wrap.classList.add("is-active");
            vinyl.classList.add("is-spinning");
            showToast("Playing song in YouTube player");
        }

        function playMusicBoxNote(freq)
        {
            if (!audioCtx)
            {
                return;
            }
            const now = audioCtx.currentTime;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, now);

            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.exponentialRampToValueAtTime(0.055, now + 0.04);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);

            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(now);
            osc.stop(now + 1.45);
        }

        function updateMusicButtons()
        {
            const topBtn = document.getElementById("musicToggleBtn");
            const drawerBtn = document.getElementById("drawerMusicBtn");
            const vinyl = document.getElementById("vinylRecordImg");
            topBtn.classList.toggle("is-active", isMusicPlaying);
            drawerBtn.textContent = isMusicPlaying ? "Pause Music" : "Play Music";
            vinyl.classList.toggle("is-spinning", isMusicPlaying || document.getElementById("ytIframeWrap").classList.contains("is-active"));
        }

        function toggleMusic()
        {
            const customAudio = document.getElementById("customAudioEl");

            if (isMusicPlaying)
            {
                isMusicPlaying = false;
                if (hasCustomAudio)
                {
                    customAudio.pause();
                }
                if (musicIntervalId)
                {
                    clearInterval(musicIntervalId);
                    musicIntervalId = null;
                }
                updateMusicButtons();
                showToast("Music paused");
                return;
            }

            isMusicPlaying = true;
            if (hasCustomAudio)
            {
                customAudio.play().catch(function ()
                {
                    showToast("Tap Play again to allow audio");
                });
            }
            else
            {
                const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
                if (AudioContextCtor)
                {
                    if (!audioCtx)
                    {
                        audioCtx = new AudioContextCtor();
                    }
                    if (audioCtx.state === "suspended")
                    {
                        audioCtx.resume();
                    }
                    playMusicBoxNote(MELODY_NOTES[noteStep % MELODY_NOTES.length]);
                    noteStep += 1;
                    musicIntervalId = setInterval(function ()
                    {
                        playMusicBoxNote(MELODY_NOTES[noteStep % MELODY_NOTES.length]);
                        noteStep += 1;
                    }, 620);
                }
            }

            updateMusicButtons();
            showToast(hasCustomAudio ? "Playing uploaded song" : "Playing romantic music box");
        }

        /* ==========================================================================
           Hero Search Pill Behavior
           ========================================================================== */
        function handleHeroSearch(evt)
        {
            evt.preventDefault();
            const q = (document.getElementById("heroSearchInput").value || "").trim().toLowerCase();
            const allRows = document.querySelectorAll(".month-row");
            allRows.forEach(function (r)
            {
                r.classList.remove("is-highlighted");
            });

            if (!q)
            {
                document.getElementById("music-section").scrollIntoView({ behavior: "smooth" });
                return;
            }

            let foundIdx = -1;
            state.months.forEach(function (m, idx)
            {
                if (foundIdx === -1)
                {
                    if (m.name.toLowerCase().includes(q) || m.note.toLowerCase().includes(q))
                    {
                        foundIdx = idx;
                    }
                }
            });

            if (foundIdx >= 0)
            {
                const target = document.querySelector('.month-row[data-month-index="' + foundIdx + '"]');
                if (target)
                {
                    target.classList.add("is-visible", "is-highlighted");
                    target.scrollIntoView({ behavior: "smooth", block: "center" });
                    showToast("Jumped to " + state.months[foundIdx].name);
                    setTimeout(function ()
                    {
                        target.classList.remove("is-highlighted");
                    }, 2800);
                }
            }
            else
            {
                showToast('No month matched "' + q + '"');
            }
        }

        /* ==========================================================================
           Lightbox & Drawer
           ========================================================================== */
        function openLightbox(src, title, subnote)
        {
            document.getElementById("lightboxImg").src = src;
            document.getElementById("lightboxCaption").textContent = title;
            document.getElementById("lightboxSubnote").textContent = subnote || "";
            document.getElementById("lightboxOverlay").classList.add("is-open");
        }

        function closeLightbox()
        {
            document.getElementById("lightboxOverlay").classList.remove("is-open");
        }

        function syncDrawerFields()
        {
            document.getElementById("inputHeroLine1").value = state.heroLine1;
            document.getElementById("inputHeroLine2").value = state.heroLine2;
            document.getElementById("inputWrapUpTitle").value = state.wrapUpTitle;
            document.getElementById("inputSongTitle").value = state.songTitle;
            document.getElementById("inputYoutubeUrl").value = state.youtubeVideoId;
            document.getElementById("inputClosingQuote").value = state.closingQuote;

            const monthSelect = document.getElementById("selectMonthIndex");
            if (monthSelect.options.length === 0)
            {
                state.months.forEach(function (m, idx)
                {
                    const opt = document.createElement("option");
                    opt.value = String(idx);
                    opt.textContent = m.name;
                    monthSelect.appendChild(opt);
                });
            }

            const activeMonthIdx = Number(monthSelect.value) || 0;
            document.getElementById("inputMonthNote").value = state.months[activeMonthIdx].note;

            const clusterSelect = document.getElementById("selectClusterIndex");
            if (clusterSelect.options.length === 0)
            {
                for (let i = 0; i < 5; i += 1)
                {
                    const opt = document.createElement("option");
                    opt.value = String(i);
                    opt.textContent = "Closing Photo #" + (i + 1);
                    clusterSelect.appendChild(opt);
                }
            }
        }

        function openDrawer()
        {
            syncDrawerFields();
            document.getElementById("drawerBackdrop").classList.add("is-open");
            document.getElementById("editorDrawer").classList.add("is-open");
        }

        function closeDrawer()
        {
            document.getElementById("drawerBackdrop").classList.remove("is-open");
            document.getElementById("editorDrawer").classList.remove("is-open");
        }

        function readImageFileAsDataUrl(file, callback)
        {
            if (!file)
            {
                return;
            }
            const reader = new FileReader();
            reader.onload = function (evt)
            {
                if (evt.target && typeof evt.target.result === "string")
                {
                    callback(evt.target.result);
                }
            };
            reader.readAsDataURL(file);
        }

        /* ==========================================================================
           Wire Events & Initialize
           ========================================================================== */
        function bindEvents()
        {
            document.getElementById("heroSearchForm").addEventListener("submit", handleHeroSearch);

            document.getElementById("heroPolaroidTrigger").addEventListener("click", function ()
            {
                openLightbox(state.heroPhoto, state.heroLine1 + " " + state.heroLine2, "Our favorite moment to start the year.");
            });

            document.getElementById("musicPolaroid1").addEventListener("click", function ()
            {
                openLightbox(document.getElementById("musicPhotoImg1").src, "Our Song Memory #1", state.songTitle);
            });

            document.getElementById("musicPolaroid2").addEventListener("click", function ()
            {
                openLightbox(document.getElementById("musicPhotoImg2").src, "Our Song Memory #2", state.songTitle);
            });

            document.getElementById("ytPosterCover").addEventListener("click", activateYouTubePlayer);
            document.getElementById("ytRedPlayBtn").addEventListener("click", function (evt)
            {
                evt.stopPropagation();
                activateYouTubePlayer();
            });
            document.getElementById("ytFallbackAudioBtn").addEventListener("click", function (evt)
            {
                evt.stopPropagation();
                toggleMusic();
            });

            document.getElementById("lightboxCloseBtn").addEventListener("click", closeLightbox);
            document.getElementById("lightboxOverlay").addEventListener("click", function (evt)
            {
                if (evt.target.id === "lightboxOverlay")
                {
                    closeLightbox();
                }
            });

            document.getElementById("musicToggleBtn").addEventListener("click", toggleMusic);
            document.getElementById("drawerMusicBtn").addEventListener("click", toggleMusic);
            document.getElementById("openEditorBtn").addEventListener("click", openDrawer);
            document.getElementById("closeEditorBtn").addEventListener("click", closeDrawer);
            document.getElementById("drawerBackdrop").addEventListener("click", closeDrawer);

            document.addEventListener("keydown", function (evt)
            {
                if (evt.key === "Escape")
                {
                    closeLightbox();
                    closeDrawer();
                }
            });

            document.getElementById("inputHeroLine1").addEventListener("input", function (evt)
            {
                state.heroLine1 = evt.target.value || "HAPPY";
                renderHeroAndHeadings();
                persistState();
            });

            document.getElementById("inputHeroLine2").addEventListener("input", function (evt)
            {
                state.heroLine2 = evt.target.value || "NEW YEAR";
                renderHeroAndHeadings();
                persistState();
            });

            document.getElementById("inputWrapUpTitle").addEventListener("input", function (evt)
            {
                state.wrapUpTitle = evt.target.value || "2026 WRAP UP";
                renderHeroAndHeadings();
                persistState();
            });

            document.getElementById("inputSongTitle").addEventListener("input", function (evt)
            {
                state.songTitle = evt.target.value || "Our Song";
                renderHeroAndHeadings();
                persistState();
            });

            document.getElementById("inputYoutubeUrl").addEventListener("change", function (evt)
            {
                const parsedId = extractYouTubeId(evt.target.value);
                if (parsedId)
                {
                    state.youtubeVideoId = parsedId;
                    persistState();
                    showToast("YouTube song updated");
                }
            });

            document.getElementById("inputClosingQuote").addEventListener("input", function (evt)
            {
                state.closingQuote = evt.target.value;
                const q = document.getElementById("closingQuoteDisplay");
                if (q)
                {
                    q.textContent = state.closingQuote;
                }
                persistState();
            });

            document.getElementById("selectMonthIndex").addEventListener("change", function (evt)
            {
                const idx = Number(evt.target.value) || 0;
                document.getElementById("inputMonthNote").value = state.months[idx].note;
            });

            document.getElementById("inputMonthNote").addEventListener("input", function (evt)
            {
                const idx = Number(document.getElementById("selectMonthIndex").value) || 0;
                state.months[idx].note = evt.target.value;
                const rowNote = document.querySelector('.month-row[data-month-index="' + idx + '"] .month-note');
                if (rowNote)
                {
                    rowNote.textContent = evt.target.value;
                }
                persistState();
            });

            document.getElementById("uploadHeroPhoto").addEventListener("change", function (evt)
            {
                const file = evt.target.files && evt.target.files[0];
                readImageFileAsDataUrl(file, function (dataUrl)
                {
                    state.heroPhoto = dataUrl;
                    renderHeroAndHeadings();
                    persistState();
                    showToast("Hero Polaroid updated");
                });
            });

            document.getElementById("uploadMonthPhoto").addEventListener("change", function (evt)
            {
                const file = evt.target.files && evt.target.files[0];
                const idx = Number(document.getElementById("selectMonthIndex").value) || 0;
                readImageFileAsDataUrl(file, function (dataUrl)
                {
                    state.months[idx].photo = dataUrl;
                    renderTimeline();
                    persistState();
                    showToast(state.months[idx].name + " photo updated");
                });
            });

            document.getElementById("uploadClusterPhoto").addEventListener("change", function (evt)
            {
                const file = evt.target.files && evt.target.files[0];
                const idx = Number(document.getElementById("selectClusterIndex").value) || 0;
                readImageFileAsDataUrl(file, function (dataUrl)
                {
                    state.clusterPhotos[idx] = dataUrl;
                    renderClosingCluster();
                    persistState();
                    showToast("Closing photo #" + (idx + 1) + " updated");
                });
            });

            document.getElementById("uploadCustomAudio").addEventListener("change", function (evt)
            {
                const file = evt.target.files && evt.target.files[0];
                if (!file)
                {
                    return;
                }
                const customAudio = document.getElementById("customAudioEl");
                customAudio.src = URL.createObjectURL(file);
                hasCustomAudio = true;
                if (musicIntervalId)
                {
                    clearInterval(musicIntervalId);
                    musicIntervalId = null;
                }
                isMusicPlaying = true;
                customAudio.play().catch(function () {});
                updateMusicButtons();
                showToast("Loaded song: " + file.name);
            });

            document.getElementById("resetScrapbookBtn").addEventListener("click", function ()
            {
                state = cloneData(DEFAULT_SCRAPBOOK_DATA);
                try
                {
                    localStorage.removeItem(STORAGE_KEY);
                }
                catch (err)
                {
                    /* Ignore */
                }
                renderHeroAndHeadings();
                renderTimeline();
                renderClosingCluster();
                syncDrawerFields();
                showToast("Reset to original 2026 scrapbook");
            });
        }

        function initApp()
        {
            loadSavedState();
            renderHeroAndHeadings();
            renderTimeline();
            renderClosingCluster();
            bindEvents();
            updateMusicButtons();
        }

        window.addEventListener("DOMContentLoaded", initApp);
