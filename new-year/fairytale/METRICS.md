# Fairytale campaign analytics (RU / EN / HY)
Existing Umami Cloud site, same public website ID as the portfolio. No additional vendor pixel, identification, email/personal data, raw referrer, hash or arbitrary query collection. DNT/GPC skip tracking. Campaign tags are allow-listed shared labels from the campaign plan.
- Page view + `fairytale_landing`: arrival.
- `fairytale_video_nav`, `fairytale_book_nav`, `fairytale_gift_open`: selections.
- `fairytale_video_started` (autoplay included), `fairytale_video_25/50/75/complete` (actual media ranges watched; complete = 95% coverage), `fairytale_sound_on`.
- `fairytale_book_open`, `fairytale_book_first_spread`, `fairytale_examples_view`, `fairytale_letter_open`, `fairytale_prices_view`.
- `fairytale_order_{video,book,general}_intent`: opening the corresponding order popup, not an order.
- `fairytale_order_{video,book,general}_{telegram,whatsapp,email}`: primary conversion proxy, measured only if the user selects a channel in the order popup. Contact/outbound clicks and chat-open separately. Prefilled text is never included in analytics.
- Language-specific page paths and language switch; only allowed UTM values forwarded on language switch.
- Use exact creative tags, NOT individual recipient or ad-platform click IDs. One event per document; blocked/opt-out browsers excluded. Telegram click is not a sent message or paid order; reconcile real paid orders manually. VK Ads pixel is not configured by Umami; no claim of automated VK optimization.

## VK landing links
Use the current RU price/landing, campaign fairytales-dec24:
- https://eyeanton.github.io/new-year/fairytale/?utm_source=vk&utm_medium=cpc&utm_campaign=fairytales-dec24&utm_content=movie-vk-9x16
- https://eyeanton.github.io/new-year/fairytale/?utm_source=vk&utm_medium=cpc&utm_campaign=fairytales-dec24&utm_content=movie-vk-4x5
- https://eyeanton.github.io/new-year/fairytale/?utm_source=vk&utm_medium=cpc&utm_campaign=fairytales-dec24&utm_content=book-vk-9x16
- https://eyeanton.github.io/new-year/fairytale/?utm_source=vk&utm_medium=cpc&utm_campaign=fairytales-dec24&utm_content=book-vk-4x5
