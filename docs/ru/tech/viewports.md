# Viewports и breakpoints

Ширины указаны в **CSS px** (viewport), не в физических дюймах.

## Breakpoints проекта

| Token | Min-width | Устройства |
| --- | ---: | --- |
| (default) | 0–425 | iPhone SE, iPhone 14 (390), узкие Android |
| `ph:` | 426px | Phablet, широкие телефоны |
| `tab:` | 768px | iPad portrait, планшеты |
| `lap:` | 1024px | iPad landscape, ноуты |
| `desk:` | 1280px | Ноут / монитор 1366+ |
| `wide:` | 1440px | MacBook Pro, WQHD effective |
| `fhd:` | 1920px | Full HD, 4K @ 200% |
| `uhd:` | 2560px | QHD / 4K @ 150% |

Tailwind: `ph:`, `tab:`, `lap:`, `desk:`, `wide:`, `fhd:`, `uhd:`.

Для max-width мобилки: `max-[425px]:`.

## Hero layout

| Диапазон | Раскладка |
| --- | --- |
| ≤425px | Колонка: заголовок → текст + кнопки → видео внизу |
| 426–767px | Текст слева, компактное видео справа (~33%) |
| 768–1023px | Текст слева, видео справа (~36%) |
| 1024px+ | Десктоп: заголовок сверху, CTA снизу, видео справа 40–50% |

## Тестовые ширины

320, 390, 425, 426, 768, 1024, 1280, 1366, 1440, 1920, 2560.
