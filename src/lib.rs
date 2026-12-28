//! Single-page landing site for RustCloud built with Rune (desktop + WebAssembly).

#![forbid(unsafe_code)]

use rune::{AppSpec, Color, Cx, El, Icon, ScrollSpec, TextStyle, col, el, icon, row, text};

static INTER_VARIABLE: &[u8] = include_bytes!("../assets/fonts/InterVariable.ttf");
static OPEN_MONO_REGULAR: &[u8] = include_bytes!("../assets/fonts/OpenMono-Regular.ttf");
static OPEN_MONO_MEDIUM: &[u8] = include_bytes!("../assets/fonts/OpenMono-Medium.ttf");

const FONTS: &[&[u8]] = &[INTER_VARIABLE, OPEN_MONO_REGULAR, OPEN_MONO_MEDIUM];
const FAMILIES: (&str, &str) = ("Inter", "OpenMono");

const URL_RELEASES: &str = "https://github.com/rustcloud-app/RustCloud/releases/latest";
const URL_MAIN_REPO: &str = "https://github.com/rustcloud-app/RustCloud";
const URL_LYRICS_REPO: &str = "https://github.com/rustcloud-app/lyrics";
const URL_ROLES_REPO: &str = "https://github.com/rustcloud-app/roles";
const URL_SITE_REPO: &str = "https://github.com/rustcloud-app/site";
const URL_CLOUDTIPS: &str = "https://pay.cloudtips.ru/p/0f9e310f";
const URL_ORG: &str = "https://github.com/rustcloud-app";

const BG_DEEP: u32 = 0x080808;
const BG_BASE: u32 = 0x161616;
const BG_ELEVATED: u32 = 0x242424;
const BG_HOVER: u32 = 0x2E2E2E;
const TEXT_1: u32 = 0xFAFAFA;
const TEXT_2: u32 = 0xAEAEAE;
const TEXT_3: u32 = 0x808080;
const ACCENT: u32 = 0xFF5500;
const ACCENT_HOVER: u32 = 0xFF6A1F;
const ACCENT_TEXT: u32 = 0x14100F;
const SUPPORTER_AMBER: u32 = 0xF59E0B;

#[inline]
fn rgb(v: u32) -> Color {
    rgba(v, 0xFF)
}

#[inline]
fn rgba(v: u32, a: u8) -> Color {
    Color::srgba_u8(((v >> 16) & 0xFF) as u8, ((v >> 8) & 0xFF) as u8, (v & 0xFF) as u8, a)
}

#[inline]
fn line_subtle() -> Color {
    rgba(0xFFFFFF, 0x14)
}

#[inline]
fn line_base() -> Color {
    rgba(0xFFFFFF, 0x1C)
}

#[inline]
fn accent_soft() -> Color {
    rgba(ACCENT, 0x24)
}

const T_DISPLAY: TextStyle = TextStyle::new(34.0, 680.0).lh(38.0).tracking(-1.0);
const T_SECTION: TextStyle = TextStyle::new(18.0, 630.0).lh(23.0).tracking(-0.36);
const T_CARD_TITLE: TextStyle = TextStyle::new(14.0, 600.0).lh(20.0).tracking(-0.14);
const T_BODY: TextStyle = TextStyle::new(14.0, 420.0).lh(22.0);
const T_UI: TextStyle = TextStyle::new(13.0, 450.0).lh(20.0).tracking(-0.04);
const T_UI_MED: TextStyle = TextStyle::new(13.0, 560.0).lh(20.0).tracking(-0.04);
const T_CAPTION: TextStyle = TextStyle::new(12.0, 450.0).lh(17.0);
const T_MONO: TextStyle = TextStyle::new(11.5, 450.0).lh(16.0);

const BAR_HEIGHTS: [f32; 42] = [
    0.26, 0.34, 0.52, 0.44, 0.68, 0.84, 0.62, 0.48, 0.72, 0.92, 0.76, 0.54, 0.42, 0.66, 0.88,
    0.96, 0.74, 0.58, 0.46, 0.70, 0.82, 0.60, 0.38, 0.50, 0.78, 0.90, 0.68, 0.56, 0.44, 0.64,
    0.86, 0.72, 0.48, 0.36, 0.54, 0.76, 0.62, 0.44, 0.32, 0.46, 0.30, 0.22,
];

static LOGO: Icon = Icon {
    name: "rustcloud-logo",
    view: 932.0,
    body: r#"<g transform="translate(-82.93 -82.0)"><path d="M684.01 292.5C687.89 306.5 691.76 320.5 695.63 334.5C701.4 337.44 708.17 338.83 714.21 341.36C720.73 344.09 726.88 347.9 733.5 350.28C746.17 342.97 758.83 335.66 771.5 328.35C783.29 340.07 795.08 351.78 806.86 363.5C804.91 371.5 795.22 383.67 790.68 391.22C789.07 393.9 785.82 397.58 785.3 400.69C784.69 404.42 788.62 409.07 790.25 412.26C792.45 416.54 794.44 420.95 796.03 425.5C797.75 430.46 798.74 436.05 801.5 440.5C815.46 443.98 829.42 447.46 843.37 450.94C843.37 465.12 843.37 479.31 843.37 493.5C853.8 496.19 865.01 495.59 876.01 498.5C909.7 507.41 940.41 527.11 961.35 555.17C1014.77 626.74 997.11 731.72 920.72 779.22C911.67 784.85 902.44 790.24 892.36 793.81C859.67 805.41 831.45 803.23 797.5 803.3C753.5 803.39 709.5 803.28 665.5 803.33C569.17 803.42 472.83 803.05 376.5 803.3C343.5 803.38 310.5 803.33 277.5 803.3C259.2 803.28 240.78 803.93 222.5 803.13C138.52 799.45 83.09 713.42 109.24 634.67C119.25 604.51 141.81 578.31 169.6 563.07C180.79 556.93 192.87 553.51 205.08 550.17C205.08 541.68 205.08 533.18 205.08 524.69C215.89 521.91 226.69 519.13 237.5 516.35C239.67 512.05 240.49 507.21 242.28 502.73C244.49 497.17 247.66 492.01 249.94 486.5C244.42 476.83 238.89 467.17 233.36 457.5C235 453.72 238.63 450.95 241.54 448.04C247.36 442.23 253.26 434.37 260.5 430.38C270.17 435.98 279.83 441.58 289.5 447.19C299.17 443.13 308.83 439.06 318.5 435C321.5 424.15 324.5 413.3 327.5 402.46C340.17 402.46 352.83 402.46 365.5 402.46C368.26 413.14 371.02 423.82 373.78 434.5C383.69 438.7 393.59 442.89 403.5 447.09C413.17 441.5 422.83 435.91 432.5 430.32C439.19 434.38 444.84 441.61 450.22 447.27C453.34 450.55 456.99 453.53 459.16 457.5C453.68 467.17 448.2 476.83 442.72 486.5C444.86 491.94 447.99 496.95 450.16 502.39C451.78 506.46 452.67 510.84 454.5 514.78C461.45 507.2 465.67 503.57 475.31 499.5C475.31 483.5 475.31 467.5 475.31 451.5C486.82 444.4 505.63 446.31 517.5 439.87C520.26 432.87 522.17 425.59 525.15 418.63C527.64 412.83 531.11 407.38 533.31 401.5C526.21 388.83 519.11 376.17 512 363.5C517.8 355.04 526.34 348.29 533.5 341.01C537.71 336.73 542.16 331.25 547.5 328.45C560.17 335.71 572.83 342.96 585.5 350.22C592.45 347.19 599.03 343.33 606.1 340.58C611.62 338.43 617.9 337.27 623.09 334.5C626.79 320.5 630.49 306.5 634.19 292.5C642.67 290.59 652.78 291.61 661.5 291.66C668.79 291.7 676.91 290.99 684.01 292.5ZM654.66 410.44C646.44 411.02 638.77 413.25 631.36 416.82C623.11 420.8 615.51 426.05 609.58 433.09C579.81 468.46 594.74 519.97 636.56 536.91C645.26 540.44 655.2 541.52 664.5 540.8C701.95 537.92 730.13 501.37 723.84 464.53C719.88 441.29 703.52 423.1 682.05 414.47C673.37 410.99 663.96 409.78 654.66 410.44ZM337.67 494.36C331.19 495.39 325.4 497.91 319.87 501.38C283.23 524.44 290.63 581.09 332.81 592.6C339.62 594.45 346.53 594.95 353.5 593.89C372.6 590.99 389.25 577.09 394.67 558.27C402.21 532.05 386.57 501.77 359.38 495.27C352.39 493.6 344.77 493.22 337.67 494.36ZM506.73 580.42C487.35 582.83 489.96 603.43 489.97 617.5C489.99 654.17 490.06 690.83 489.97 727.5C489.96 733.05 489.32 738.97 490.15 744.47C491.53 753.7 500.35 760.47 509.5 760.17C529.73 759.52 528.26 739.89 528.22 725.5C528.11 688.17 528.2 650.83 528.16 613.5C528.15 607.45 529.07 600.59 527.71 594.66C525.67 585.77 515.52 579.32 506.73 580.42ZM658.61 600.27C642.15 603.38 643.72 621.88 643.64 634.5C643.43 666.49 643.68 698.51 643.79 730.5C643.84 744.87 644.41 760.5 663.5 759.92C682.47 759.35 682.06 742.57 682.08 728.5C682.14 702.5 682.19 676.5 681.99 650.5C681.9 639.38 683.44 626.43 681.76 615.55C680.13 604.91 668.76 598.35 658.61 600.27ZM429.75 638.44C420.96 639.35 414.21 646.85 413.3 655.53C411.54 672.47 413.07 692.27 413.1 709.5C413.11 719.86 411.68 734.62 413.29 744.44C414.8 753.7 423.41 760.08 432.5 759.94C441.58 759.79 449.4 753.61 450.84 744.47C451.71 738.96 451.25 733.07 451.32 727.5C451.48 714.5 451.28 701.5 451.27 688.5C451.26 677.8 452.97 662.75 450.72 652.61C448.62 643.13 439.09 637.47 429.75 638.44ZM583.61 638.38C575.42 639.18 568.1 646.34 567.02 654.5C566.37 659.4 566.8 664.56 566.79 669.5C566.76 680.17 566.81 690.83 566.82 701.5C566.82 711.5 566.69 721.5 566.81 731.5C566.87 735.77 566.54 740.24 567.2 744.47C568.63 753.69 577.36 760.39 586.5 760.05C595.5 759.72 603.31 753.49 604.75 744.44C605.47 739.89 605.08 735.1 605.12 730.5C605.19 720.5 605.11 710.5 605.12 700.5C605.13 689.5 605.25 678.5 605.13 667.5C605.07 662.95 605.43 658.21 604.64 653.72C602.87 643.79 593.44 637.42 583.61 638.38ZM734.79 658.39C727.45 660.11 722.07 666.09 720.96 673.5C718.93 687.01 720.51 706.42 720.53 720.5C720.55 728.66 719.04 738.38 721.26 746.3C723.69 754.98 732.68 760.71 741.5 760.06C749.12 759.49 755.9 753.79 758.09 746.51C760.12 739.75 758.91 731.49 758.95 724.5C759 712.83 758.98 701.17 758.92 689.5C758.89 683.36 759.69 676.5 757.87 670.56C754.92 660.88 744.24 656.18 734.79 658.39ZM350.59 677.26C344.53 678.68 339.16 683.78 337.24 689.68C335.22 695.85 336.21 703.09 336.12 709.5C336.03 716.17 336.12 722.83 336.15 729.5C336.16 734.32 335.63 739.43 336.44 744.2C338.15 754.19 347.59 760.97 357.5 759.99C363.84 759.37 370.14 755.17 372.77 749.28C375.66 742.8 374.46 734.54 374.49 727.64C374.53 717.64 375.88 698.87 373.46 690.09C370.73 680.19 360.38 674.97 350.59 677.26Z" fill="currentColor" fill-rule="evenodd"/></g>"#,
};

static PLAY: Icon = Icon {
    name: "play",
    view: 16.0,
    body: r#"<path d="M5 3.6v8.8l7-4.4z" fill="currentColor"/>"#,
};

static PAUSE: Icon = Icon {
    name: "pause",
    view: 16.0,
    body: r#"<rect x="4" y="3.5" width="3" height="9" rx="0.8" fill="currentColor"/><rect x="9" y="3.5" width="3" height="9" rx="0.8" fill="currentColor"/>"#,
};

static BADGE: Icon = Icon {
    name: "badge",
    view: 16.0,
    body: r##"<path d="M8 1.5l1.9 1.1 2.2-.1 1 1.9 1.9 1.1-.1 2.2 1.1 1.9-1.1 1.9.1 2.2-1.9 1.1-1 1.9-2.2-.1L8 14.5l-1.9-1.1-2.2.1-1-1.9-1.9-1.1.1-2.2L1 8l1.1-1.9-.1-2.2 1.9-1.1 1-1.9 2.2.1L8 1.5z" fill="currentColor"/><path d="M5.4 8.1l1.8 1.8 3.5-3.6" stroke="#121212" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>"##,
};

static EXTERNAL: Icon = Icon {
    name: "external",
    view: 16.0,
    body: r#"<path d="M6.5 3.5h-2.5a1 1 0 0 0-1 1v7.5a1 1 0 0 0 1 1h7.5a1 1 0 0 0 1-1V9.5M9.5 2.5h4v4M13.5 2.5l-5.5 5.5" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" fill="none"/>"#,
};

struct State {
    playing: bool,
    active_bar: usize,
}

impl Default for State {
    fn default() -> Self {
        Self {
            playing: false,
            active_bar: 15,
        }
    }
}

fn open_link(url: &'static str) {
    #[cfg(target_arch = "wasm32")]
    {
        let _ = rune::web::open_url(url);
    }
    #[cfg(not(target_arch = "wasm32"))]
    {
        let _ = url;
    }
}

fn link_btn(key: &'static str, label: &'static str, url: &'static str, primary: bool) -> El {
    el().key(key)
        .role("link")
        .label(label)
        .focusable(true)
        .h(38.0)
        .px(18.0)
        .center()
        .radius(8.0)
        .fill(rgb(if primary { ACCENT } else { BG_ELEVATED }))
        .border(0.5, if primary { rgb(ACCENT) } else { line_base() })
        .hover(rgb(if primary { ACCENT_HOVER } else { BG_HOVER }))
        .on_press(move |_: &mut State| open_link(url))
        .child(
            text(label)
                .font(T_UI_MED)
                .color(rgb(if primary { ACCENT_TEXT } else { TEXT_1 }))
                .single_line(),
        )
}

fn nav_link(key: &'static str, label: &'static str, url: &'static str) -> El {
    el().key(key)
        .role("link")
        .label(label)
        .focusable(true)
        .h(30.0)
        .px(10.0)
        .center()
        .radius(6.0)
        .hover(rgb(BG_ELEVATED))
        .on_press(move |_: &mut State| open_link(url))
        .child(text(label).font(T_UI).color(rgb(TEXT_2)).single_line())
}

fn repo_row(
    key: &'static str,
    name: &'static str,
    desc: &'static str,
    url: &'static str,
) -> El {
    row()
        .key(key)
        .role("link")
        .label(name)
        .focusable(true)
        .w_full()
        .px(16.0)
        .py(13.0)
        .gap(14.0)
        .center_y()
        .hover(rgb(BG_HOVER))
        .on_press(move |_: &mut State| open_link(url))
        .child(
            col()
                .grow(1.0)
                .min_w(0.0)
                .gap(2.0)
                .child(text(name).font(T_CARD_TITLE).color(rgb(TEXT_1)))
                .child(text(desc).font(T_CAPTION).color(rgb(TEXT_2))),
        )
        .child(icon(&EXTERNAL, 14.0).color(rgb(TEXT_3)).a11y_hidden())
}

fn view(s: &State, _cx: &mut Cx<State>) -> El {
    let header = row()
        .w_full()
        .max_w(880.0)
        .h(52.0)
        .px(8.0)
        .center_y()
        .gap(10.0)
        .child(icon(&LOGO, 26.0).color(rgb(ACCENT)).a11y_hidden())
        .child(text("RustCloud").font(T_CARD_TITLE).color(rgb(TEXT_1)))
        .child(
            el().px(7.0)
                .py(2.0)
                .radius(4.0)
                .fill(rgb(BG_ELEVATED))
                .border(0.5, line_subtle())
                .child(text("v0.1.0").font(T_MONO).color(rgb(TEXT_3))),
        )
        .child(el().grow(1.0))
        .child(nav_link("nav-gh", "GitHub", URL_MAIN_REPO))
        .child(nav_link("nav-lrc", "База LRC", URL_LYRICS_REPO))
        .child(nav_link("nav-roles", "Роли", URL_ROLES_REPO));

    let mut wave = row().gap(3.0).center_y().h(34.0).grow(1.0).min_w(0.0);
    for (idx, h_norm) in BAR_HEIGHTS.iter().enumerate() {
        let h_px = (h_norm * 30.0).max(6.0);
        let played = idx <= s.active_bar;
        wave = wave.child(
            el().key(format!("bar-{idx}"))
                .w(4.0)
                .h(h_px)
                .radius(2.0)
                .fill(rgb(if played { ACCENT } else { BG_HOVER }))
                .on_press(move |s: &mut State| {
                    s.active_bar = idx;
                }),
        );
    }

    let dock_preview = row()
        .key("dock-preview")
        .w_full()
        .px(14.0)
        .py(12.0)
        .gap(14.0)
        .center_y()
        .radius(12.0)
        .fill(rgb(BG_ELEVATED))
        .border(0.5, line_base())
        .child(
            el().key("dock-play")
                .role("button")
                .label(if s.playing { "Пауза" } else { "Воспроизвести" })
                .focusable(true)
                .w(34.0)
                .h(34.0)
                .center()
                .radius(17.0)
                .fill(rgb(ACCENT))
                .on_press(|s: &mut State| {
                    s.playing = !s.playing;
                    s.active_bar = (s.active_bar + 3) % BAR_HEIGHTS.len();
                })
                .child(
                    icon(if s.playing { &PAUSE } else { &PLAY }, 14.0)
                        .color(rgb(ACCENT_TEXT))
                        .a11y_hidden(),
                ),
        )
        .child(
            col()
                .w(136.0)
                .gap(1.0)
                .child(text("Night Signal").font(T_UI_MED).color(rgb(TEXT_1)).single_line())
                .child(text("Интерактивный скраббер").font(T_CAPTION).color(rgb(TEXT_3)).single_line()),
        )
        .child(wave)
        .child(
            text(format!(
                "{:02}:{:02} / 03:42",
                (s.active_bar * 5) / 60,
                (s.active_bar * 5) % 60
            ))
            .font(T_MONO)
            .color(rgb(TEXT_2))
            .single_line(),
        );

    let hero = col()
        .w_full()
        .gap(18.0)
        .child(
            text("Десктопный клиент SoundCloud для Windows на Rust")
                .font(T_DISPLAY)
                .color(rgb(TEXT_1)),
        )
        .child(
            text(
                "Интерфейс собран на GPU-движке Rune. Звук идёт через cpal без Mutex и без записи треков на SSD по умолчанию. Тексты ищутся по числовому track_id, на lrclib.net и распознаются локально через GigaAM v3 или whisper.cpp.",
            )
            .font(T_BODY)
            .color(rgb(TEXT_2)),
        )
        .child(
            row()
                .gap(10.0)
                .pt(4.0)
                .child(link_btn("cta-dl", "Скачать для Windows", URL_RELEASES, true))
                .child(link_btn("cta-src", "Исходный код", URL_MAIN_REPO, false)),
        )
        .child(el().pt(6.0).w_full().child(dock_preview));

    let tech_section = col()
        .w_full()
        .gap(10.0)
        .child(text("Как устроен клиент").font(T_SECTION).color(rgb(TEXT_1)))
        .child(
            col()
                .w_full()
                .padding(18.0)
                .gap(14.0)
                .radius(10.0)
                .fill(rgb(BG_BASE))
                .border(0.5, line_subtle())
                .child(
                    col()
                        .gap(4.0)
                        .child(text("Аудио и память").font(T_CARD_TITLE).color(rgb(TEXT_1)))
                        .child(
                            text(
                                "Поток вывода cpal работает через кольцевой буфер без блокировок. HLS-сегменты читаются потоково в RAM-кэш до 64 МБ. В релизной сборке v0.1.0 пиковое потребление памяти составляет 99–108 МБ, бинарник весит 59 МБ.",
                            )
                            .font(T_UI)
                            .color(rgb(TEXT_2)),
                        ),
                )
                .child(el().w_full().h(1.0).fill(line_subtle()))
                .child(
                    col()
                        .gap(4.0)
                        .child(text("Live Lyrics и редактор LRC").font(T_CARD_TITLE).color(rgb(TEXT_1)))
                        .child(
                            text(
                                "Порядок поиска: локальный SQLite, база rustcloud-app/lyrics по точному track_id, lrclib.net, NetEase. Если текста нет, запускается локальный GigaAM v3 INT8 (~320 МБ) или whisper.cpp. В редакторе доступны сдвиг таймкодов, разделение строк и undo/redo.",
                            )
                            .font(T_UI)
                            .color(rgb(TEXT_2)),
                        ),
                )
                .child(el().w_full().h(1.0).fill(line_subtle()))
                .child(
                    col()
                        .gap(4.0)
                        .child(text("Токены и локальные данные").font(T_CARD_TITLE).color(rgb(TEXT_1)))
                        .child(
                            text(
                                "Токен OAuth хранится только в Windows Credential Manager (keyring) и не попадает в логи или базу. История, локальные плейлисты и кэш обложек лежат локально в SQLite.",
                            )
                            .font(T_UI)
                            .color(rgb(TEXT_2)),
                        ),
                ),
        );

    let repos_section = col()
        .w_full()
        .gap(10.0)
        .child(text("Репозитории rustcloud-app").font(T_SECTION).color(rgb(TEXT_1)))
        .child(
            col()
                .w_full()
                .radius(10.0)
                .fill(rgb(BG_BASE))
                .border(0.5, line_subtle())
                .clip_rounded(10.0)
                .child(repo_row(
                    "repo-main",
                    "rustcloud-app/RustCloud",
                    "Клиент для Windows: cpal, HLS, SQLite, SMTC, глобальные горячие клавиши и OTA.",
                    URL_MAIN_REPO,
                ))
                .child(el().w_full().h(1.0).fill(line_subtle()))
                .child(repo_row(
                    "repo-lyrics",
                    "rustcloud-app/lyrics",
                    "Публичная база .lrc по SoundCloud track_id с проверкой и сборкой index.json.",
                    URL_LYRICS_REPO,
                ))
                .child(el().w_full().h(1.0).fill(line_subtle()))
                .child(repo_row(
                    "repo-roles",
                    "rustcloud-app/roles",
                    "Список ролей и благодарностей донатерам (roles.json для значков в профилях).",
                    URL_ROLES_REPO,
                ))
                .child(el().w_full().h(1.0).fill(line_subtle()))
                .child(repo_row(
                    "repo-site",
                    "rustcloud-app/site",
                    "Исходный код этой страницы, собранной на Rune Web (WebAssembly).",
                    URL_SITE_REPO,
                )),
        );

    let support_section = row()
        .w_full()
        .padding(18.0)
        .gap(16.0)
        .center_y()
        .radius(10.0)
        .fill(accent_soft())
        .border(0.5, line_base())
        .child(icon(&BADGE, 22.0).color(rgb(SUPPORTER_AMBER)).a11y_hidden())
        .child(
            col()
                .grow(1.0)
                .min_w(0.0)
                .gap(2.0)
                .child(text("Поддержать проект").font(T_CARD_TITLE).color(rgb(TEXT_1)))
                .child(
                    text("Значок донатера выдаётся при переводе от 500 ₽. Укажите числовой SoundCloud ID в комментарии.")
                        .font(T_CAPTION)
                        .color(rgb(TEXT_2)),
                ),
        )
        .child(link_btn("cta-support", "CloudTips", URL_CLOUDTIPS, false));

    let footer = row()
        .w_full()
        .pt(8.0)
        .pb(20.0)
        .center_y()
        .gap(12.0)
        .child(
            text("MIT License · rustcloud-app · Неофициальный клиент SoundCloud")
                .font(T_CAPTION)
                .color(rgb(TEXT_3)),
        )
        .child(el().grow(1.0))
        .child(nav_link("ft-org", "GitHub организации", URL_ORG));

    let canvas = col()
        .w_full()
        .max_w(880.0)
        .padding(28.0)
        .gap(32.0)
        .radius(10.0)
        .fill(rgb(BG_BASE))
        .border(0.5, line_subtle())
        .child(hero)
        .child(tech_section)
        .child(repos_section)
        .child(support_section)
        .child(footer);

    col()
        .w_full()
        .h_full()
        .fill(rgb(BG_DEEP))
        .child(
            col()
                .key("page-scroll")
                .w_full()
                .grow(1.0)
                .shrink()
                .scroll(ScrollSpec { stick_bottom: false })
                .child(
                    col()
                        .w_full()
                        .center()
                        .px(20.0)
                        .py(12.0)
                        .gap(10.0)
                        .child(header)
                        .child(canvas),
                ),
        )
}

#[cfg_attr(target_arch = "wasm32", wasm_bindgen::prelude::wasm_bindgen(start))]
pub fn start() {
    let spec = AppSpec::<State> {
        fonts: FONTS,
        families: FAMILIES,
        ..AppSpec::new("RustCloud", (1280.0, 820.0), State::default, view)
    };
    rune::App::new(spec).run();
}
