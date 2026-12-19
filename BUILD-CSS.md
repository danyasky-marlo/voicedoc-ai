# Сборка стилей (Tailwind) — один раз и после каждого изменения вёрстки

Нужен установленный Node.js (nodejs.org, версия LTS).

В папке сайта (где лежит index.html) выполните:

    npm install
    npm run build:css

Появится файл `tailwind.css`. Загрузите его на GitHub рядом с `index.html`.
Пока файла нет, сайт сам подгружает Tailwind с CDN (как раньше), поэтому ничего не сломается.

Когда менять: если вы добавили или изменили в index.html классы вида `px-6`, `text-sm`, `md:flex` и т. п.,
запустите `npm run build:css` ещё раз и загрузите новый tailwind.css.
Папку `node_modules` на GitHub загружать не нужно (она в .gitignore).
