# BERNANDETTA

[Главная](https://mulrina.github.io/brenandetta/) · [Бронирование](https://mulrina.github.io/brenandetta/booking.html)

В этой ветке хранится статическая версия сайта для GitHub Pages. Редактируемый проект React и TypeScript находится в архиве для передачи программисту.

## Сборка и просмотр

Запустите команды с Node.js 18 или новее.

```sh
npm run build
python -m http.server 8000 --directory dist
```

Откройте `http://localhost:8000/`. Под видео находится форма выбора дат. Она открывает `booking.html` с выбранными параметрами. Для загрузки наличия и цен из Bnovo нужен интернет.

| Путь | Назначение |
| --- | --- |
| `src/` | Входные HTML-страницы, стили и JavaScript для статической сборки |
| `src/assets/booking-widget.css` | Адаптивные стили формы под видео |
| `src/assets/site-contact-and-booking.js` | Контактный номер и подключение оформления формы к статической версии |
| `public/` | Фото, видео, шрифты и PDF |
| `dist/` | Результат сборки |

GitHub Pages берет файлы из корня ветки `main`. После сборки перенесите измененные файлы из `dist` в соответствующие пути в корне.

[Документация по бронированию и мобильной проверке](docs/booking.md)
