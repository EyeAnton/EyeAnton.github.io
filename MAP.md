# MAP — где что лежит (генерируется tools/mkmap.py, не править руками)



Формат: `L<номер> имя` — объявление верхнего уровня; `- L<n> название` — раздел.

Перегенерировать после правок структуры: `python3 tools/mkmap.py`.



## app.js
  L14 CATEGORIES
  L15 PROJECTS
  L16 SITE
  L17 PROFILE
  L20 UI
  L29 applySite
  L37 PAGE_ANCHOR
  L38 offPage
  L42 linkHref
  L43 applyLinks
  L55 loadSite
  L57 store
  L62 lang
  L63 filter
  L66 esc
  L67 PAGE
  L70 EDITOR
  L76 agent
  L79 plural
  L85 num
  L89 COVER_FITS
  L90 coverStyle
  L100 coverHTML
  L115 badgeHTML
  L123 pageURL
  L125 linksHTML
  L137 hrefAttr
  L138 setupCardLinks
  L152 TRY_TXT
  L162 tryHover
  L163 novelBlock
  L164 tryKind
  L171 tryHTML
  L180 STICKER_PAGE
  L181 STICKER_MAX
  L182 stickerPhoto
  L183 stickerTryHTML
  L194 cleanPhoto
  L204 stickerState
  L212 stickerErr
  L213 stickerDrop
  L218 stickerPick
  L231 stickerGo
  L243 giftPeek
  L271 peekLine
  L272 novelLine
  L285 novelPeek
  L299 novelJs
  L300 loadNovel
  L305 openNovel
  L333 setupTryCovers
  L353 tagsHTML
  L357 CARD_PARTS
  L358 cardParts
  L374 cardHTML
  L386 statsHTML
  L395 areasHTML
  L403 softHTML
  L405 expHTML
  L420 L
  L421 imgSrc
  L422 getIn
  L426 fld
  L433 empty
  L434 imgHTML
  L436 loopHTML
  L440 codeHTML
  L441 ext
  L443 hasHead
  L444 each
  L445 btns
  L448 videoHTML
  L458 BLOCK_HTML
- L499 the Virtual Gifts case (styles: gifts.css, gc-*; the three interactive ones are run by gifts.js)
  L590 giftsData
  L591 giftChat
  L595 giftPhone
  L602 PLATFORM_ICONS
  L608 statNum
  L614 SAFARI
  L615 chainBody
  L631 OWN_HEAD
  L633 headHTML
  L639 nextHTML
  L646 blockHTML
  L660 blocksHTML
  L662 vio
  L665 watchVideos
  L671 arrangeBlocks
  L687 renderHome
  L727 renderProjects
  L739 renderProject
  L777 cvAvailable
  L778 renderContact
  L796 STYLE_KEYS
  L801 gapKey
  L802 gapScale
  L803 nextShown
  L808 setGap
  L821 gapStyles
  L822 applyGaps
  L832 gapResize
  L835 styleBlocks
  L856 io
  L861 firstRender
  L862 watchReveal
  L870 render
  L913 rail
  L914 setupRail
  L941 railScroll
  L975 xWait
  L976 runExport
  L1020 xNextGift
  L1034 xView
  L1040 setupExports
  L1055 agentText
  L1057 linkMd
  L1058 renderAgent
  L1087 setProjects
  L1095 EDITABLE
  L1101 decorateForEditor
  L1122 bootEditor
  L1268 setupStackTips
  L1302 heroGiftList
  L1303 pickHeroGift
  L1310 pickBoxGift
  L1327 boxesOpened
  L1328 boxesY
  L1329 boxFromExport
  L1337 setupScrollBoxes
  L1346 scrollBoxes
  L1370 setupUnbox
- L1532 mini chat: the feedback-chat component (repo feedback-chat, loaded from its Pages)
  L1535 startChat
  L1566 setupToTop
  L1587 setupCoverZoom

## admin.js
  L9 REPO
  L10 BRANCH
  L11 DATA
  L12 SITE_FILE
  L13 SHOTS
  L14 MAX_W
  L15 OWNER
  L18 FIREBASE
  L25 FB
  L26 TOKEN_PATH
  L27 STICKER_TOKEN_PATH
  L29 q
  L30 h
  L32 token
  L33 data
  L34 savedJSON
  L35 site
  L36 siteSaved
  L37 sel
  L38 pvLang
  L39 pending
  L40 replaced
  L44 gh
  L63 getFile
  L65 putFile
  L79 deleteFile
  L85 utf8ToB64
  L90 b64ToUtf8
  L94 fb
  L96 initFirebase
  L115 loginStatus
  L121 onUser
  L140 askToken
  L146 useToken
  L197 LOCAL
  L199 readJSON
  L205 load
  L223 normalize
  L234 clean
  L253 imagesOf
  L262 serialize
  L263 serializeSite
  L264 projectsDirty
  L265 siteDirty
  L266 isDirty
  L268 publish
  L311 PAGES
  L312 I18N_EL
  L315 hiddenCSS
  L323 bakeHTML
  L330 bakePages
  L349 setStatus
  L354 updateStatus
  L361 catName
  L363 renderList
  L415 coverType
  L417 renderEditor
  L505 FIT_OPTS
  L513 coverPos
  L515 coverFitHTML
  L545 coverInput
  L560 setPath
  L634 shrink
  L660 renderPreview
  L675 renderAll
  L681 BLOCKS
  L691 KEY_LABEL
  L704 LISTS
  L726 loc
  L727 head
  L728 hasHead
  L729 items
  L730 TYPES
  L808 tl
  L809 SUBS
  L850 seLang
  L851 seTarget
  L852 seBlock
  L853 seAddAt
  L854 seUndo
  L855 seFold
  L856 frameLoaded
  L858 getPath
  L859 fromField
  L862 toField
  L863 srcOf
  L865 seProject
  L866 curBlocks
  L867 findBlock
  L868 panelObj
  L869 newId
  L870 blockLabel
  L961 hideText
  L971 hideTab
  L980 refreshTimer
  L981 refreshFrame
  L987 scrollFrameTo
  L997 externalPage
  L999 isStkPage
  L1000 loadFrame
  L1025 selectBlock
  L1031 blockAction
  L1056 addBlock
  L1065 renderTargets
  L1073 renderSeBlocks
  L1134 openPage
  L1140 textFields
  L1159 LINK_DEFAULT
  L1163 ANCHORS
  L1166 linkField
  L1172 anchorList
  L1175 field
  L1183 repeater
  L1203 giftsBase
  L1205 giftsCache
  L1206 giftsFor
  L1217 giftPicker
  L1235 giftPick
  L1249 arrBtns
  L1254 bField
  L1305 STYLE_OPTS
  L1314 styleClip
  L1315 styleSection
  L1348 CARD_LABELS
  L1349 cardOrder
  L1353 cardSection
  L1363 setCard
  L1373 setStyle
  L1381 renderSePanel
  L1555 readRaw
  L1561 upload
  L1689 history
  L1690 restoredFrom
  L1692 loadHistory
  L1710 ADMIN_MSG
  L1711 renderHistory
  L1726 restoreVersion
  L1764 STK_REPO
  L1765 STK_FILE
  L1766 stkToken
  L1767 stkEdits
  L1769 stkApi
  L1788 stkLoad
  L1807 stkRender
  L1835 STK_SITE
  L1836 stkLang
  L1837 stkFrameLoad
  L1838 stkRefreshCount
  L1844 stkShowView
  L1906 setMode
  L1921 renderSite
- типы блоков (TYPES): hero, stats, areas, showcase, stack, exp, contact, general, text, facts, stats, cards, flow, code, strip, cast, pair, lineups, covers, vcovers, phones, results, image, gallery, video, quote, links, novel, points, specs, split, rail, chain, export, unbox, list2, lanes, gifts-showcase, gifts-process, gifts-catalog, next

## guest.js
  L7 startGuest
  L158 openCvPreview

## novel.js
- L57 sound effects: synthesized on the fly, nothing to download. The context starts on the first click
- L407 the floating window: a teaser square in the bottom-right corner → opens over the page → folds back

## gifts.js

## style.css
- L3 header
- L64 hero
- L131 section heads
- L137 filters
- L147 grid & cards
- L222 featured case
- L242 contact (CTA with light beams)
- L258 footer
- L527 guest cursor: Figma-style collaborator drops a CV file (guest.js)
- L583 CV preview popup (guest.js → openCvPreview)
- L621 stack chip tooltip (app.js: profile.stackInfo)
- L707 back to top (setupToTop in app.js): bottom middle on every page, half-transparent; shows after one screen of scroll
- L732 mini chat (feedback-chat component, startChat in app.js): Lighthouse colours; stands on the novel teaser (novel.js: as wide as the chat button, 112px on a phone) while it's shown
- L736 a cover zoomed in (setupCoverZoom in app.js): over the darkened, blurred page, like the gift overlay

## case.css
- L5 hero
- L57 facts
- L77 shared bits
- L86 task cards
- L94 pipeline
- L134 one story in a row
- L171 casts
- L182 library
- L191 promo
- L229 result

## design-system.css

## gifts.css
- L14 showcase: laptop + phone mockups
- L111 cards: task & delivery
- L126 style
- L146 process: one gift, five steps
- L200 pipeline
- L264 export animation (runExport in app.js)
- L315 chain: a story as an equation (frame + prompt = video)
- L349 interactive catalog
- L394 delivery callout
- L438 results
- L451 overlay: the page dims and blurs a little, the gift plays over it; a click anywhere closes

## novel.css
- L15 the window: laid out open in the middle (novel.js place()), folded = moved and scaled into the corner
- L79 the phone
- L168 the library

## index.html
- id: baked-hidden@27, cvTop@36, lang@38, home@42, numbers@61, stats@61, about@63, areas@69, soft@72, work@76, showcase@81, tools@85, stackTitle@86, stack@87, experience@90, exp@95, contact@98, year@111

## project.html
- id: baked-hidden@28, cvTop@37, lang@39, projHead@43, projBlocks@44, projContact@46, year@59

## projects.html
- id: baked-hidden@25, cvTop@34, lang@36, filters@48, grid@49, year@65

## contact.html
- id: baked-hidden@25, cvTop@34, lang@36, cvLinks@52, channels@56, areas@62, year@68

## admin.html
- id: logout@199, login@208, googleBtn@211, loginStatus@212, tokenSetup@215, tokenWhy@216, token@222, tokenBtn@223, app@228, stickerTokenSetup@230, stickerToken@233, stickerTokenBtn@234, stickerTokenStatus@234, modes@236, projectsMode@243, items@246, addBtn@247, edit@249, siteMode@254, seTarget@257, seOpen@258, seBlocks@260, seFrameWrap@274, seFrame@274, sePanel@276, stickerMode@281, stkViewList@284, stkViewPage@285, stkLang@286, stkSave@289, stkUndo@290, stkReload@291, stkStatus@292, stkList@294, stkPage@295, stkFrame@297, historyMode@300, hist@303, bar@308, status@309, reloadBtn@311, saveBtn@312
