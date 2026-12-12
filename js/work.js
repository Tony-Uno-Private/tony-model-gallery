// 作品詳細ページ（静的版）
// データ取得元: js/works-data.js の window.worksData
// 外部API / データベース通信は一切行わない

(function () {
    'use strict';

    const SITE_URL = 'https://tony-models.com';

    const GENRE_NAMES = {
        aircraft: '飛行機モデル',
        afv: 'AFVモデル',
        ship: '艦船モデル',
        robot: 'ロボット・SFモデル',
        other: 'その他モデル'
    };

    let currentWork = null;

    // ---------- ユーティリティ ----------

    function getWorkId() {
        return new URLSearchParams(window.location.search).get('id');
    }

    function findWork(id) {
        const list = window.worksData;
        if (!Array.isArray(list)) {
            return null;
        }
        return list.find(function (w) {
            return w && w.id === id;
        }) || null;
    }

    function setText(id, value) {
        const el = document.getElementById(id);
        if (el) {
            el.textContent = value == null ? '' : String(value);
        }
    }

    function setAttr(id, attr, value) {
        const el = document.getElementById(id);
        if (el) {
            el.setAttribute(attr, value == null ? '' : String(value));
        }
    }

    // ---------- 描画 ----------

    function renderWork(work) {
        setText('workTitle', work.title);
        setText('workDate', work.completed_date || '完成年月不明');

        const mainImg = document.getElementById('mainImage');
        if (mainImg) {
            mainImg.src = work.main_image || '';
            mainImg.alt = work.title || '';
        }

        setText('workDescription', work.description);

        const detail = document.getElementById('workDetailText');
        if (detail) {
            detail.textContent = '';
            if (work.detail_text) {
                String(work.detail_text).split(/\n+/).forEach(function (line) {
                    const t = line.trim();
                    if (t) {
                        const p = document.createElement('p');
                        p.textContent = t;
                        detail.appendChild(p);
                    }
                });
            }
        }

        renderAdditionalImages(work);
        setText('likeCount', work.likes || 0);
        updateMeta(work);
    }

    function renderAdditionalImages(work) {
        const section = document.getElementById('additionalImagesSection');
        const container = document.getElementById('additionalImages');
        if (!container) {
            return;
        }

        container.textContent = '';

        const images = Array.isArray(work.additional_images) ? work.additional_images : [];

        if (images.length === 0) {
            if (section) {
                section.style.display = 'none';
            }
            return;
        }

        if (section) {
            section.style.display = '';
        }

        images.forEach(function (item, index) {
            if (!item || !item.url) {
                return;
            }

            const wrapper = document.createElement('div');
            wrapper.className = 'additional-image-item';

            const img = document.createElement('img');
            img.src = item.url;
            img.alt = item.caption || (work.title + ' 詳細写真 ' + (index + 1));
            img.loading = 'lazy';
            wrapper.appendChild(img);

            if (item.caption) {
                const p = document.createElement('p');
                p.textContent = item.caption;
                wrapper.appendChild(p);
            }

            container.appendChild(wrapper);
        });
    }

    function updateMeta(work) {
        const canonicalUrl = SITE_URL + '/work.html?id=' + encodeURIComponent(work.id);
        const genreName = GENRE_NAMES[work.genre] || '';
        const description = (work.description || '').replace(/\s+/g, ' ').slice(0, 120);

        document.title = work.title + ' - 余暇が出来たので模型製作を再開した件';

        setAttr('canonicalTag', 'href', canonicalUrl);
        setAttr('ogTitle', 'content', work.title);
        setAttr('ogDescription', 'content', description);
        setAttr('ogImage', 'content', work.main_image || '');
        setAttr('ogUrl', 'content', canonicalUrl);
        setAttr('twitterTitle', 'content', work.title);
        setAttr('twitterDescription', 'content', description);
        setAttr('twitterImage', 'content', work.main_image || '');

        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc) {
            metaDesc.setAttribute('content', description);
        }

        const jsonLd = document.getElementById('jsonLd');
        if (jsonLd) {
            jsonLd.textContent = JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'VisualArtwork',
                name: work.title,
                url: canonicalUrl,
                image: work.main_image || '',
                description: work.description || '',
                dateCreated: work.completed_date || '',
                artform: genreName
            });
        }
    }

    // ---------- その他の挙動 ----------

    function hideInactiveSections() {
        const like = document.querySelector('.like-section');
        if (like) {
            like.style.display = 'none';
        }
        const comments = document.querySelector('.comments-section');
        if (comments) {
            comments.style.display = 'none';
        }
    }

    function setupBackButton(work) {
        const back = document.getElementById('backToGallery');
        if (!back) {
            return;
        }
        back.addEventListener('click', function () {
            if (work && work.genre) {
                window.location.href = 'gallery.html?genre=' + encodeURIComponent(work.genre);
            } else {
                window.location.href = 'index.html';
            }
        });
    }

    function setupScrollTop() {
        const btn = document.getElementById('scrollToTop');
        if (btn) {
            btn.addEventListener('click', function () {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        }
    }

    function showError(message) {
        const title = document.getElementById('workTitle');
        if (title) {
            title.textContent = message;
        }
        const desc = document.getElementById('workDescription');
        if (desc) {
            desc.textContent = 'ギャラリーページから作品を選び直してください。';
        }
        const main = document.querySelector('.work-main-image');
        if (main) {
            main.style.display = 'none';
        }
        const section = document.getElementById('additionalImagesSection');
        if (section) {
            section.style.display = 'none';
        }
    }

    // ---------- 起動 ----------

    function init() {
        hideInactiveSections();
        setupScrollTop();

        const workId = getWorkId();

        if (!workId) {
            showError('作品が指定されていません');
            return;
        }

        if (!Array.isArray(window.worksData)) {
            console.error('worksData が読み込まれていません。js/works-data.js の読み込み順を確認してください。');
            showError('作品データを読み込めませんでした');
            return;
        }

        const work = findWork(workId);

        if (!work) {
            showError('作品が見つかりませんでした');
            console.error('該当IDの作品がありません:', workId);
            return;
        }

        currentWork = work;
        renderWork(work);
        setupBackButton(work);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
