# Portfolio analytics: Umami Cloud Hobby

The tracker is active when the verified public `WEBSITE_ID` in `analytics.js` is populated, and inactive when empty. Do not use
the fixture ID from the tests. To activate, obtain the public Website ID from
your [Umami Cloud dashboard](https://cloud.umami.is/) after adding
`eyeanton.github.io` under Settings → Websites. Confirm that the tracking code
matches the Cloud tracker and the exact site. Do not use a login or API key in
the repository. Set `WEBSITE_ID`, run `python3 tools/bake.py`, and run the checks
below. To revert, clear the same ID and rebake (or revert the merge).

Analytics covers the site's four public portfolio pages. It does not cover
the shared domain's individual sub-sites, the portfolio editor, email
opens or the existing feedback chat. There is no pixel in emails, replay,
custom visitor ID, or analytics event with destination address, form data,
unfiltered query strings or hashes. An active GPC or DNT signal disables the
tracker. As with any website analytics provider, the service receives
connection metadata when the browser calls it. Keep the dashboard private.
A contact click shows intent, not a message sent. A click or page view alone
doesn't prove the visitor is a particular person, or even necessarily human.

## Campaign URLs

Use shared group tags for the original campaigns; never put a name, email, handle, or other identity in URLs. `a` is the product
packshot offer; `b` is the creative-iteration offer. Choose email vs. a public
intake from the delivery channel.

- A / email: https://eyeanton.github.io/?utm_source=agency_outreach&utm_medium=email&utm_campaign=creative_2026_12&utm_content=a
- B / email: https://eyeanton.github.io/?utm_source=agency_outreach&utm_medium=email&utm_campaign=creative_2026_12&utm_content=b
- A / intake: https://eyeanton.github.io/?utm_source=agency_outreach&utm_medium=intake&utm_campaign=creative_2026_12&utm_content=a
- B / intake: https://eyeanton.github.io/?utm_source=agency_outreach&utm_medium=intake&utm_campaign=creative_2026_12&utm_content=b

For wave 2, use the same four combinations, replacing only the campaign value
with `creative_2026_12_w2`. Example:
https://eyeanton.github.io/?utm_source=agency_outreach&utm_medium=email&utm_campaign=creative_2026_12_w2&utm_content=a
Other values are discarded except for the explicit warm-outreach workflow below.

Review UTM → `creative_2026_12` or `creative_2026_12_w2` and Attribution → Triggered event →
`contact_email` or `contact_telegram`. Use the same date window as sent messages,
replies and briefs in the tracker. Hobby includes campaign reports, but not
analytics API access: read/export aggregate figures directly from the dashboard.

## Test and release

```sh
python3 tools/check.py
python3 tools/smoke.py
node tools/test-analytics.cjs
# Optional: exercise the official tracker with the real HTTP transport mocked.
curl --fail --silent --show-error --location https://cloud.umami.is/script.js -o /tmp/umami-official-tracker.js
node tools/test-analytics.cjs /tmp/umami-official-tracker.js
```

After authorized deployment using the verified website ID, open the deployed
portfolio via a tagged link in a clean browser session and confirm a pageview
in the dashboard. Then open Contacts, click Telegram and Email without sending
a message, and confirm both named events. Inspect the requests to confirm only
the allowed values are sent. Record test activity separately from outreach.

## Reading the portfolio blocks

On the home page, `section_view_skills`, `section_view_video`,
`section_view_projects`, `section_view_tools`, `section_view_experience`, and
`section_view_contact` each fire once per open document after half of the
respective heading actually enters a visible viewport. The heading, not the
full area of a tall mobile section, defines the threshold. Background tabs
don't count until brought forward; browsers without IntersectionObserver
skip these impressions. These are opportunities to see a block, not proof
someone read it.

The fixed AI video events are `video_sample_play` (first actual playback),
`video_novels_case_click`, `video_gifts_case_click`, and `video_brief_click`.
The last three require a genuine mouse, touch or keyboard activation of their
specific link. Each also counts only once per open document. They say nothing
about video completion, project readership, message delivery or a paid brief.
The tracker can miss a fast exit before it loads; raw destination, case query,
form text, current video time, identity and click contents are never sent.

Compare plays, case clicks and brief clicks against `section_view_video`
for the same period and campaign/variant in Umami; compare qualified replies
and paid pilots against sent letters in the outreach tracker. Counts are
approximate (privacy signals, blockers, repeated visits, and a click can
precede an observed impression). Reuse the supported UTM tags; only the bounded warm-outreach landing page workflow below supports per-message tokens.

The poster gallery uses fixed `video_tile_{anticafe,santa,sheep,fairy,maiden}_click` events for deliberate tile selections. Muted, in-card loops do not log a play or touch the modal player.
A tile selection is intent; `video_sample_play` now marks actual playback of
any gallery clip in the built-in player (first only). The external/direct video
fallback may not produce a playback event. `section_view_soft_skills` measures
the second skill column by its headline, using the same policy above.

## Warm outreach landing attribution

Explicitly requested 2027-01-02: one random per-message token (16 lowercase
hex digits, generated independently of name/contact) in `utm_content` with
`_portfolio` suffix; `utm_source=agency_outreach`, `utm_medium=email` or
`telegram`, `utm_campaign=warm_newyear_20270102`. The home page only records
this complete tuple on its pageview; named interaction events do not carry it.
No mapping is published here. Do not add emails, contacts, hashes of contact
information, arbitrary strings, external trackers, email pixels, persistent
IDs, or attach the identity through any other field. The private Job Radar
sheet records mapping and sent state. The requested pricing URL is unverified;
do not enable `_pricing` until an actual approved public route is verified.
The reserved synthetic QA campaign `qa_warm_20270102` accepts only
`0000000000000000_portfolio`; exclude it from outreach reports. Browser privacy
preferences still disable analytics. A tagged pageview is a tagged link's
observed loading, not provable access by a known individual; forwarded links,
previews, repeated loads and blocked analytics affect interpretation.
