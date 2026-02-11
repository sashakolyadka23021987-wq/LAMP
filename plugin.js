(function () {
    var plugin = {};

    plugin.home = function () {
        return new Promise(resolve => {
            // Список головних категорій
            resolve([
                {
                    title: 'Усі фільми',
                    url: plugin.api('list', {page: 1})
                }
            ]);
        });
    };

    // Отримати список фільмів/серіалів
    plugin.list = function (params) {
        var page = params.page || 1;
        var url = `https://uafix.net/?page=${page}`;

        return fetch(url)
            .then(res => res.text())
            .then(html => {
                var parser = new DOMParser();
                var doc = parser.parseFromString(html, 'text/html');

                var items = [];
                doc.querySelectorAll('.movie-item, .film-card').forEach(el => {
                    var titleEl = el.querySelector('h3 a');
                    if (!titleEl) return;

                    var title = titleEl.innerText.trim();
                    var href = titleEl.getAttribute('href');

                    var poster = el.querySelector('img') ? el.querySelector('img').getAttribute('src') : '';

                    items.push({
                        title: title,
                        url: plugin.api('detail', {link: href}),
                        icon: poster
                    });
                });

                return items;
            });
    };

    // Детальна сторінка фільму -> знайти посилання на відео
    plugin.detail = function (params) {
        return fetch(params.link)
            .then(res => res.text())
            .then(html => {
                var parser = new DOMParser();
                var doc = parser.parseFromString(html, 'text/html');

                // Спроба знайти відео у <video> або <iframe>
                var videoUrl = '';

                var videoEl = doc.querySelector('video source');
                if (videoEl) {
                    videoUrl = videoEl.getAttribute('src');
                }

                if (!videoUrl) {
                    // Альтернатива — iframe
                    var iframe = doc.querySelector('iframe');
                    if (iframe) {
                        videoUrl = iframe.getAttribute('src');
                    }
                }

                if (!videoUrl) {
                    return Promise.reject('Відео не знайдено');
                }

                return {
                    title: doc.querySelector('h1') ? doc.querySelector('h1').innerText : '',
                    url: videoUrl
                };
            });
    };

    Lampa.Plugin.add('uafix', plugin.home);
})();
