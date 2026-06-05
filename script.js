(function () {
    'use strict';

    /* ==================== 歌曲数据 ==================== */
    const playlist = [
        {
            id: 1,
            title: '夜色中的钢琴',
            artist: 'Luna Vee',
            duration: 372,
            cover: 'https://picsum.photos/seed/music-night/400/400',
            src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
        },
        {
            id: 2,
            title: '盛夏光年',
            artist: 'Echo Park',
            duration: 285,
            cover: 'https://picsum.photos/seed/music-summer/400/400',
            src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'
        },
        {
            id: 3,
            title: '城市霓虹',
            artist: 'Neon Drive',
            duration: 418,
            cover: 'https://picsum.photos/seed/music-neon/400/400',
            src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'
        },
        {
            id: 4,
            title: '晨光序曲',
            artist: 'Aurora Skies',
            duration: 326,
            cover: 'https://picsum.photos/seed/music-aurora/400/400',
            src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3'
        },
        {
            id: 5,
            title: '远方来信',
            artist: 'Miles Away',
            duration: 394,
            cover: 'https://picsum.photos/seed/music-mail/400/400',
            src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3'
        },
        {
            id: 6,
            title: '林间微风',
            artist: 'Forest Whispers',
            duration: 247,
            cover: 'https://picsum.photos/seed/music-forest/400/400',
            src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3'
        },
        {
            id: 7,
            title: '蓝色协奏曲',
            artist: 'Blue Note Trio',
            duration: 352,
            cover: 'https://picsum.photos/seed/music-blue/400/400',
            src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3'
        }
    ];

    /* ==================== 状态 ==================== */
    const state = {
        currentIndex: 0,
        isPlaying: false,
        volume: 0.7,
        isMuted: false,
        lastVolume: 0.7,
        isDraggingProgress: false,
        isDraggingVolume: false,
        repeatMode: 'all' // 'all' | 'one' | 'off'
    };

    /* ==================== DOM ==================== */
    const audio = document.getElementById('audio');
    const playBtn = document.getElementById('playBtn');
    const playIcon = document.getElementById('playIcon');
    const pauseIcon = document.getElementById('pauseIcon');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const shuffleBtn = document.getElementById('shuffleBtn');
    const repeatBtn = document.getElementById('repeatBtn');
    const coverDisc = document.getElementById('coverDisc');
    const coverImage = document.getElementById('coverImage');
    const songTitle = document.getElementById('songTitle');
    const songArtist = document.getElementById('songArtist');
    const currentTimeEl = document.getElementById('currentTime');
    const durationEl = document.getElementById('duration');
    const progressTrack = document.getElementById('progressTrack');
    const progressFill = document.getElementById('progressFill');
    const progressThumb = document.getElementById('progressThumb');
    const volumeTrack = document.getElementById('volumeTrack');
    const volumeFill = document.getElementById('volumeFill');
    const volumeThumb = document.getElementById('volumeThumb');
    const muteBtn = document.getElementById('muteBtn');
    const volumeHigh = document.getElementById('volumeHigh');
    const volumeMute = document.getElementById('volumeMute');
    const playlistEl = document.getElementById('playlist');
    const playlistCount = document.getElementById('playlistCount');

    /* ==================== 工具函数 ==================== */
    function formatTime(sec) {
        if (!isFinite(sec) || isNaN(sec)) return '00:00';
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60);
        return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    }

    function getCurrentSong() {
        return playlist[state.currentIndex];
    }

    /* ==================== 渲染播放列表 ==================== */
    function renderPlaylist() {
        const html = playlist.map((song, idx) => {
            const isActive = idx === state.currentIndex;
            return `
                <li class="song-item ${isActive ? 'active' : ''}" data-index="${idx}">
                    <span class="song-index">${String(idx + 1).padStart(2, '0')}</span>
                    <span class="song-eq">
                        <span class="eq-bar"></span>
                        <span class="eq-bar"></span>
                        <span class="eq-bar"></span>
                        <span class="eq-bar"></span>
                    </span>
                    <span class="song-thumb" style="background-image:url('${song.cover}')"></span>
                    <span class="song-meta">
                        <span class="song-name">${song.title}</span>
                        <span class="song-author">${song.artist}</span>
                    </span>
                    <span class="song-time">${formatTime(song.duration)}</span>
                    <span class="song-actions">
                        <button class="icon-btn" aria-label="喜欢" data-action="like">
                            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                            </svg>
                        </button>
                        <button class="icon-btn" aria-label="更多" data-action="more">
                            <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                                <circle cx="5" cy="12" r="1.6"/>
                                <circle cx="12" cy="12" r="1.6"/>
                                <circle cx="19" cy="12" r="1.6"/>
                            </svg>
                        </button>
                    </span>
                </li>
            `;
        }).join('');

        playlistEl.innerHTML = html;
        playlistCount.textContent = playlist.length + ' 首';

        // 绑定列表点击事件
        playlistEl.querySelectorAll('.song-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.closest('[data-action]')) return;
                const idx = parseInt(item.getAttribute('data-index'), 10);
                if (idx !== state.currentIndex) {
                    loadSong(idx);
                    playSong();
                }
            });
        });
    }

    /* ==================== 加载歌曲 ==================== */
    function loadSong(index) {
        if (index < 0) index = playlist.length - 1;
        if (index >= playlist.length) index = 0;
        state.currentIndex = index;

        const song = getCurrentSong();
        songTitle.textContent = song.title;
        songArtist.textContent = song.artist;
        coverImage.style.backgroundImage = `url('${song.cover}')`;
        audio.src = song.src;

        // 重置进度
        progressFill.style.width = '0%';
        progressThumb.style.left = '0%';
        currentTimeEl.textContent = '00:00';
        durationEl.textContent = formatTime(song.duration);

        // 更新列表激活态
        playlistEl.querySelectorAll('.song-item').forEach((el, i) => {
            el.classList.toggle('active', i === index);
        });
    }

    /* ==================== 播放控制 ==================== */
    function playSong() {
        const playPromise = audio.play();
        if (playPromise !== undefined) {
            playPromise.then(() => {
                state.isPlaying = true;
                coverDisc.classList.add('playing');
                playIcon.style.display = 'none';
                pauseIcon.style.display = 'inline';
                playBtn.setAttribute('aria-label', '暂停');
            }).catch(err => {
                // 自动播放被阻止时静默处理
                console.warn('播放失败:', err);
            });
        }
    }

    function pauseSong() {
        audio.pause();
        state.isPlaying = false;
        coverDisc.classList.remove('playing');
        playIcon.style.display = 'inline';
        pauseIcon.style.display = 'none';
        playBtn.setAttribute('aria-label', '播放');
    }

    function togglePlay() {
        if (state.isPlaying) {
            pauseSong();
        } else {
            playSong();
        }
    }

    function nextSong(autoPlay) {
        let next = state.currentIndex + 1;
        if (next >= playlist.length) next = 0;
        loadSong(next);
        if (autoPlay !== false) playSong();
    }

    function prevSong() {
        // 如果当前播放时间 > 3 秒，视为重新播放当前歌曲
        if (audio.currentTime > 3) {
            audio.currentTime = 0;
            return;
        }
        let prev = state.currentIndex - 1;
        if (prev < 0) prev = playlist.length - 1;
        loadSong(prev);
        playSong();
    }

    /* ==================== 进度条交互 ==================== */
    function updateProgressUI() {
        if (state.isDraggingProgress) return;
        const pct = (audio.currentTime / audio.duration) * 100 || 0;
        progressFill.style.width = pct + '%';
        progressThumb.style.left = pct + '%';
        currentTimeEl.textContent = formatTime(audio.currentTime);
    }

    function setProgressFromEvent(e) {
        const rect = progressTrack.getBoundingClientRect();
        const x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
        let pct = x / rect.width;
        pct = Math.max(0, Math.min(1, pct));
        if (isFinite(audio.duration)) {
            audio.currentTime = pct * audio.duration;
        }
        progressFill.style.width = (pct * 100) + '%';
        progressThumb.style.left = (pct * 100) + '%';
        currentTimeEl.textContent = formatTime(pct * (audio.duration || 0));
    }

    // 鼠标/触摸事件
    progressTrack.addEventListener('mousedown', (e) => {
        state.isDraggingProgress = true;
        setProgressFromEvent(e);
    });

    document.addEventListener('mousemove', (e) => {
        if (state.isDraggingProgress) {
            setProgressFromEvent(e);
        }
        if (state.isDraggingVolume) {
            setVolumeFromEvent(e);
        }
    });

    document.addEventListener('mouseup', () => {
        state.isDraggingProgress = false;
        state.isDraggingVolume = false;
    });

    // 触摸支持
    progressTrack.addEventListener('touchstart', (e) => {
        state.isDraggingProgress = true;
        setProgressFromEvent(e);
    }, { passive: true });

    document.addEventListener('touchmove', (e) => {
        if (state.isDraggingProgress) {
            setProgressFromEvent(e);
        }
        if (state.isDraggingVolume) {
            setVolumeFromEvent(e);
        }
    }, { passive: true });

    document.addEventListener('touchend', () => {
        state.isDraggingProgress = false;
        state.isDraggingVolume = false;
    });

    /* ==================== 音量控制 ==================== */
    function updateVolumeUI() {
        const vol = state.isMuted ? 0 : state.volume;
        const pct = vol * 100;
        volumeFill.style.width = pct + '%';
        volumeThumb.style.left = pct + '%';
        volumeHigh.style.display = state.isMuted || vol === 0 ? 'none' : 'inline';
        volumeMute.style.display = state.isMuted || vol === 0 ? 'inline' : 'none';
    }

    function setVolumeFromEvent(e) {
        const rect = volumeTrack.getBoundingClientRect();
        const x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
        let pct = x / rect.width;
        pct = Math.max(0, Math.min(1, pct));
        state.volume = pct;
        state.isMuted = false;
        audio.volume = pct;
        updateVolumeUI();
    }

    volumeTrack.addEventListener('mousedown', (e) => {
        state.isDraggingVolume = true;
        setVolumeFromEvent(e);
    });

    volumeTrack.addEventListener('touchstart', (e) => {
        state.isDraggingVolume = true;
        setVolumeFromEvent(e);
    }, { passive: true });

    muteBtn.addEventListener('click', () => {
        if (state.isMuted || state.volume === 0) {
            state.isMuted = false;
            audio.volume = state.lastVolume || 0.5;
            state.volume = state.lastVolume || 0.5;
        } else {
            state.lastVolume = state.volume;
            state.isMuted = true;
            audio.volume = 0;
        }
        updateVolumeUI();
    });

    /* ==================== 播放模式按钮 ==================== */
    shuffleBtn.addEventListener('click', () => {
        shuffleBtn.classList.toggle('active');
        if (shuffleBtn.classList.contains('active')) {
            // 随机选一首不同的
            let next;
            do {
                next = Math.floor(Math.random() * playlist.length);
            } while (next === state.currentIndex && playlist.length > 1);
            loadSong(next);
            playSong();
        }
    });

    repeatBtn.addEventListener('click', () => {
        const modes = ['all', 'one', 'off'];
        const currentIdx = modes.indexOf(state.repeatMode);
        state.repeatMode = modes[(currentIdx + 1) % modes.length];

        repeatBtn.classList.toggle('active', state.repeatMode !== 'off');
        repeatBtn.title = state.repeatMode === 'all'
            ? '列表循环'
            : state.repeatMode === 'one'
                ? '单曲循环'
                : '不循环';
    });

    /* ==================== audio 事件 ==================== */
    audio.addEventListener('loadedmetadata', () => {
        durationEl.textContent = formatTime(audio.duration);
    });

    audio.addEventListener('timeupdate', updateProgressUI);

    audio.addEventListener('ended', () => {
        if (state.repeatMode === 'one') {
            audio.currentTime = 0;
            playSong();
        } else if (state.repeatMode === 'off' && state.currentIndex === playlist.length - 1) {
            pauseSong();
            audio.currentTime = 0;
        } else {
            nextSong(true);
        }
    });

    audio.addEventListener('error', (e) => {
        const song = getCurrentSong();
        const filename = song.src.split('/').pop();
        console.warn(`音频加载失败: ${filename}`, e);
        // 在歌曲标题位置显示缺失提示
        const originalTitle = song.title;
        songTitle.textContent = '音源缺失';
        songTitle.style.color = '#e85a5a';
        songArtist.textContent = `请将 ${filename} 放入 assets 文件夹`;
        // 3 秒后恢复
        setTimeout(() => {
            // 仅当仍是当前歌曲时才恢复，避免切歌后覆盖新歌曲信息
            if (getCurrentSong().src === song.src) {
                songTitle.textContent = originalTitle;
                songTitle.style.color = '';
                songArtist.textContent = song.artist;
            }
        }, 3000);
    });

    /* ==================== 按钮事件 ==================== */
    playBtn.addEventListener('click', togglePlay);
    prevBtn.addEventListener('click', prevSong);
    nextBtn.addEventListener('click', () => nextSong(true));

    /* ==================== 键盘快捷键 ==================== */
    document.addEventListener('keydown', (e) => {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        switch (e.code) {
            case 'Space':
                e.preventDefault();
                togglePlay();
                break;
            case 'ArrowRight':
                if (e.shiftKey) {
                    nextSong(true);
                } else {
                    audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 5);
                }
                break;
            case 'ArrowLeft':
                if (e.shiftKey) {
                    prevSong();
                } else {
                    audio.currentTime = Math.max(0, audio.currentTime - 5);
                }
                break;
            case 'ArrowUp':
                e.preventDefault();
                state.volume = Math.min(1, state.volume + 0.05);
                state.isMuted = false;
                audio.volume = state.volume;
                updateVolumeUI();
                break;
            case 'ArrowDown':
                e.preventDefault();
                state.volume = Math.max(0, state.volume - 0.05);
                audio.volume = state.volume;
                updateVolumeUI();
                break;
        }
    });

    /* ==================== 初始化 ==================== */
    function init() {
        audio.volume = state.volume;
        updateVolumeUI();
        renderPlaylist();
        loadSong(state.currentIndex);
    }

    init();
})();
