# Official Education Source Analysis Packet

## Scope

| Packet ID | Version | Jurisdiction/system | Grade/subject | Applicable period | Analysis question | Analysis date |
| --- | --- | --- | --- | --- | --- | --- |
| OSA-KURASHI-V05 | 1.0 | 日本・次期学習指導要領検討 | 中学校家庭科 | 2026-07-18時点の検討資料 | 学習ゲームで残すべき問題解決・生活資源・デジタル記録の証拠は何か | 2026-07-18 |

## Official Source Register

| Source ID | Official title | Issuer | Document type | Version/date | Status | URL/file | Access date |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S-WG-INDEX | 教育課程部会 家庭ワーキンググループ | 文部科学省 | Official index | 2026-07-18閲覧 | 第8回が最新掲載 | https://www.mext.go.jp/b_menu/shingi/chukyo/chukyo3/114/index.html | 2026-07-18 |
| S-WG8 | 家庭WGの取りまとめについて | 文部科学省・教育課程部会家庭WG | Deliberation material | 2026-06-12 / 第8回資料1 | 検討案、未告示 | https://www.mext.go.jp/content/20260612-mxt_kyoiku02-000050371_03.pdf | 2026-07-18 |
| S-CURRENT | 中学校学習指導要領（平成29年告示）解説 技術・家庭編 | 文部科学省 | Current commentary | 平成29年告示 | 現行 | `家庭科_次期指導要領_代理店提案パッケージ/03_根拠資料_原本/03_中学校技術家庭_現行解説_平成29年告示.pdf` | 2026-07-18 |

## Source Hierarchy And Version Notes

- S-CURRENTは現行の確定資料である。
- S-WG8は次期改訂に向けた検討案であり、学習指導要領本文・評価規準ではない。
- 対外表示では「次期準拠」「必須」と断定せず、「第8回家庭WG資料が示す検討方向を踏まえた試作」とする。

## Evidence Extraction

| Requirement ID | Source | Locator | Type | Faithful summary | App interpretation |
| --- | --- | --- | --- | --- | --- |
| WG8-01 | S-WG8 | PDF p.3 | Paraphrase | 現行でも計画、実践、評価・改善の一連の学習過程を重視 | プレイを計画、実行、結果確認、改善案まで閉じる |
| WG8-02 | S-WG8 | PDF p.3 | Paraphrase | 小・中では教師主体の課題設定が残り、問題発見・解決能力の充実が必要 | 開始時に学習者が優先条件を2つ選び、課題の見方を自分で設定する |
| WG8-03 | S-WG8 | PDF p.5 | Paraphrase | デジタル操作自体でなく、実践的・体験的な活動を支える活用が必要。情報から判断し、根拠をもって表明することを重視 | 情報カード、作戦理由、行動結果を端末内で関連付けて記録する |
| WG8-04 | S-WG8 | PDF p.7、p.38 | Paraphrase | 金銭・生活時間等を中学校の「家庭生活と生活資源のマネジメント」で扱う方向 | 時間、予算、人、体力を同時に調整するゲームにする |
| WG8-05 | S-WG8 | PDF p.23 | Paraphrase | 1人1台端末を問題発見、計画、実践、評価・改善と記録蓄積に活用するイメージ | 最終画面に優先→情報→判断→変更→結果の証拠を可視化する |
| CUR-01 | S-CURRENT | 冊子p.62、p.124前後 | Paraphrase | 現行も生活の課題を設定し、実践を評価・改善する学習を位置付ける | v0.5は現行の問題解決過程とも接続する |

## Differences, Conflicts, And Gaps

| Issue | Status | Impact |
| --- | --- | --- |
| 次期の正式教科名、領域名、評価規準 | 未確定 | アプリはWG案を確定基準として表示しない |
| WG資料にゲームの具体的仕様はない | Confirmed | 優先カード、理由チップ、戦略プロファイルは教材側の設計解釈 |
| 自動評価の正式利用 | 未承認 | 成績を自動決定せず、評価証拠の有無だけ表示する |

## Rights And Approval

- 公式資料は最小限の要約とlocator提示に限定し、図表・ページ画像はアプリへ転載しない。
- 商用教材での公式準拠表示、評価規準、図表転載は教育内容責任者・権利確認者の承認対象。

## Handoff

- Confirmed requirements: WG8-01〜05を学習体験・評価証拠へ接続する。
- Interpretation requiring approval: 優先カード4種、理由チップ6種、形成的評価の見せ方。
- Prohibited claim: 「次期学習指導要領完全準拠」「自動採点」。

