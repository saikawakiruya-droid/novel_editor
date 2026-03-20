export function HelpPage() {
  return (
    <div className="h-full overflow-y-auto bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-8 space-y-10">

        {/* ヘッダー */}
        <div>
          <h1 className="text-xl font-bold text-gray-900">使い方ガイド</h1>
          <p className="mt-1 text-sm text-gray-500">
            novel editor の機能と操作方法をまとめています。
          </p>
        </div>

        {/* 目次 */}
        <nav className="bg-white rounded-xl border border-gray-200 px-5 py-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">目次</p>
          <ol className="space-y-1.5 text-sm text-blue-600">
            {[
              ['dashboard', 'ダッシュボード（付箋・グループ）'],
              ['projects', 'プロジェクト一覧'],
              ['text', '本文ビュー'],
              ['plot', 'プロットビュー'],
              ['compare', '比較ビュー'],
              ['draft', '草稿・バージョン管理'],
              ['character', 'キャラクター・会話文'],
              ['image', '画像管理'],
              ['info', 'プロジェクト情報'],
              ['flow', '制作フロー例'],
            ].map(([id, label]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="hover:underline"
                  onClick={e => {
                    e.preventDefault()
                    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
                  }}
                >
                  {label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {/* --- ダッシュボード --- */}
        <Section id="dashboard" icon="🗒" title="ダッシュボード（付箋・グループ）">
          <p>アイデアを自由に書き留めるキャンバスです。付箋を自由配置し、グループにまとめることができます。</p>

          <FeatureList items={[
            ['付箋を追加', '「+ 付箋を追加」ボタン、またはキャンバスをダブルクリック'],
            ['付箋を移動', '付箋をドラッグ＆ドロップ'],
            ['付箋を編集', '付箋の本文エリアをクリックしてそのまま入力'],
            ['色を変更', '付箋の右上カラーボタンから選択'],
            ['グループを追加', '「+ グループ」ボタン → グループのタイトルを編集'],
            ['付箋をアーカイブ', '付箋のメニュー → アーカイブ（削除ではなく非表示）'],
          ]} />

          <Example
            title="付箋 → プロジェクトに昇格"
            steps={[
              'キャンバスに付箋でアイデアをメモ',
              '付箋のメニューから「プロジェクトに昇格」を選択',
              'タイトルを確認してプロジェクトを作成',
              '自動でプロジェクト画面へ移動',
            ]}
          />
        </Section>

        {/* --- プロジェクト一覧 --- */}
        <Section id="projects" icon="📚" title="プロジェクト一覧">
          <p>1作品 = 1プロジェクトです。ナビの「プロジェクト」から全作品を一覧できます。</p>

          <FeatureList items={[
            ['新規作成', '「+ 新規プロジェクト」ボタン → タイトルを入力して作成'],
            ['プロジェクトを開く', 'カードをクリック'],
            ['削除', 'カード右端のメニュー → 削除（取り消し不可）'],
          ]} />
        </Section>

        {/* --- 本文ビュー --- */}
        <Section id="text" icon="✏️" title="本文ビュー">
          <p>
            実際の本文を書く場所です。本文は<strong>ブロック</strong>（段落・場面）単位で管理します。
          </p>

          <FeatureList items={[
            ['ブロックを追加', '末尾の「+ ブロック追加」ボタン'],
            ['ブロックを編集', 'テキストエリアをクリックして入力'],
            ['ブロックを並び替え', 'ブロック左端のハンドル（≡）をドラッグ'],
            ['シーンを設定', 'ブロックヘッダーのシーン名欄に入力（比較ビューで使用）'],
            ['時系列タグを設定', 'ブロックヘッダーの時系列欄に入力（例: 2000-01-01）'],
            ['草稿モードへジャンプ', 'ブロックの 📝 アイコンをクリック → 草稿タブへ移動'],
            ['プロットと紐付け', 'プロットビューでブロックを対応付けする（後述）'],
          ]} />

          <Example
            title="場面ごとにブロックを分割する"
            steps={[
              '「+ ブロック追加」で新しいブロックを作成',
              'ブロックヘッダーのシーン欄に「第1章 出会い」と入力',
              '本文を書く',
              '次の場面は新しいブロックで「第1章 別れ」と設定',
              '比較ビューのシーンフィルタで場面ごとに絞り込める',
            ]}
          />
        </Section>

        {/* --- プロットビュー --- */}
        <Section id="plot" icon="🗺" title="プロットビュー">
          <p>
            あらすじ・構成メモを<strong>プロットブロック</strong>として管理し、対応する本文ブロックと紐付けられます。
          </p>

          <FeatureList items={[
            ['プロットブロック追加', '「+ プロット追加」ボタン'],
            ['内容を編集', 'テキストエリアをクリックして入力'],
            ['並び替え', '左端のハンドルをドラッグ'],
            ['本文ブロックと紐付け', 'プロットブロックの「本文を紐付け」→ 対応する本文ブロックを選択'],
            ['紐付けを解除', '紐付きブロックの × ボタン'],
          ]} />

          <Example
            title="プロットから本文へ展開する"
            steps={[
              'プロットブロックに「主人公が手紙を受け取る」とメモ',
              '本文ビューでシーンを書く',
              'プロットブロックの「本文を紐付け」で対応付け',
              '比較ビューで「プロット: 主人公が手紙を受け取る」を選択すると、紐付き本文のみ表示できる',
            ]}
          />
        </Section>

        {/* --- 比較ビュー --- */}
        <Section id="compare" icon="⇄" title="比較ビュー">
          <p>
            本文ブロックをさまざまな軸で並べ替えて比較できます。最大2列を横に並べて確認できます。
          </p>

          <FeatureList items={[
            ['ストーリー順', '執筆順（本文ビューの並び）で表示'],
            ['時系列順', 'ブロックに設定した時系列タグでソート'],
            ['シーンで絞り込み', '特定のシーンに属するブロックだけ表示'],
            ['プロットで絞り込み', 'プロットブロックに紐付いた本文のみ表示'],
            ['キャラで絞り込み', '特定キャラクターが登場するブロックのみ表示'],
            ['カスタム軸の保存', '左上メニュー → 「現在の設定を軸として保存」→ 名前をつけて再利用'],
          ]} />

          <Example
            title="ストーリー順 vs 時系列順を並べて確認"
            steps={[
              '左列: ストーリー順、右列: 時系列順 を選択',
              '各ブロックが左右でどう対応しているか一目で確認できる',
              '時系列がバラバラな回想シーンを含む作品に便利',
            ]}
          />
        </Section>

        {/* --- 草稿・バージョン管理 --- */}
        <Section id="draft" icon="📝" title="草稿・バージョン管理">
          <p>
            本文ブロックの書き直し案を草稿として保存・比較・復元できます。
          </p>

          <FeatureList items={[
            ['草稿タブを開く', 'ナビの「草稿」タブ、またはブロックの 📝 アイコン'],
            ['草稿を作成', 'ブロックを選択 → 「草稿を作成」→ 別バージョンのテキストを入力'],
            ['バージョン履歴', '草稿ごとに変更履歴が保存される'],
            ['採用', '草稿を本文として採用し、現在の本文と入れ替え'],
            ['復元', '過去のバージョンに戻す'],
          ]} />

          <Example
            title="書き直し案を試す"
            steps={[
              '本文ブロックの 📝 をクリック → 草稿タブへジャンプ',
              '「草稿を作成」で別バージョンを書く',
              '元の本文と草稿を横に並べて比較',
              '気に入った方を「採用」して本文に反映',
            ]}
          />
        </Section>

        {/* --- キャラクター --- */}
        <Section id="character" icon="👤" title="キャラクター・会話文">
          <p>
            キャラクターを登録し、本文中の会話文に紐付けてハイライト表示できます。
          </p>

          <FeatureList items={[
            ['キャラクター登録', '「キャラ」タブ → 「+ キャラクター追加」→ 名前・色・説明を設定'],
            ['会話文を紐付け', '本文ビューで会話文の範囲を選択 → キャラクターを割り当て'],
            ['ハイライト表示', '各キャラクターの色で会話文が色付けされる'],
            ['キャラでフィルタ', 'キャラクター一覧の目アイコンで、そのキャラの台詞だけ表示'],
          ]} />

          <Example
            title="登場人物の台詞量を確認する"
            steps={[
              'キャラタブで登場人物A・Bを登録（色を別々に設定）',
              '本文ビューで各会話文にキャラクターを紐付け',
              'フィルタでキャラクターAのみ表示 → 台詞の量・分布を確認',
            ]}
          />
        </Section>

        {/* --- 画像管理 --- */}
        <Section id="image" icon="🖼" title="画像管理">
          <p>
            キャラクター・景色・建造物などの参考画像をカテゴリ別に管理できます。
          </p>

          <FeatureList items={[
            ['画像をアップロード', '「画像」タブ → 「+ 画像追加」→ ファイルを選択・カテゴリを設定'],
            ['カテゴリ', '人物（丸形）/ 景色（横長）/ 建造物（縦長）の3種類'],
            ['プロット・本文との連携', '画像をプロットブロックや本文ブロックのアイコンとして表示できる'],
          ]} />
        </Section>

        {/* --- プロジェクト情報 --- */}
        <Section id="info" icon="ℹ️" title="プロジェクト情報">
          <p>作品の基本情報を記録します。</p>

          <FeatureList items={[
            ['タイトル', '作品名'],
            ['あらすじ', '作品の概要'],
            ['テーマ', '作品が伝えたいこと'],
            ['締め切り', '執筆の目標日'],
            ['世界観', '舞台・設定の説明'],
            ['ストーリーライン', '物語の大まかな流れ'],
          ]} />
        </Section>

        {/* --- 制作フロー例 --- */}
        <Section id="flow" icon="🔄" title="制作フロー例">
          <p>典型的な使い方の例です。自分に合ったやり方にアレンジしてください。</p>

          <div className="space-y-6 mt-3">
            <FlowExample
              title="アイデア → 執筆 → 推敲"
              steps={[
                { label: 'ダッシュボード', desc: '付箋にアイデアを書き出す。グループで整理する' },
                { label: 'プロジェクトに昇格', desc: '付箋メニューから作品プロジェクトを作成' },
                { label: 'プロットを組む', desc: 'プロットタブで場面の流れをブロックに書く' },
                { label: '本文を書く', desc: '本文タブで各プロットに対応する本文を執筆' },
                { label: 'プロットと紐付け', desc: 'プロットブロックに対応する本文を紐付け' },
                { label: '推敲', desc: '書き直したい箇所は 📝 から草稿を作成して比較・採用' },
              ]}
            />

            <FlowExample
              title="時系列が複雑な作品を書く"
              steps={[
                { label: '本文を書く', desc: 'ストーリー順（読者視点の順番）で本文ブロックを執筆' },
                { label: '時系列タグを設定', desc: '各ブロックに時系列日時を入力（例: 2000-03-15）' },
                { label: '比較ビューで確認', desc: '左: ストーリー順、右: 時系列順 で並べて整合性を確認' },
                { label: 'カスタム軸に保存', desc: '便利な列設定を軸として保存して次回も使えるようにする' },
              ]}
            />
          </div>
        </Section>

        <div className="text-center text-xs text-gray-400 pb-8">
          novel editor — ご不明な点はアプリ開発者にお問い合わせください
        </div>
      </div>
    </div>
  )
}

// ---- 内部コンポーネント ----

function Section({ id, icon, title, children }: {
  id: string
  icon: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-4">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">{icon}</span>
        <h2 className="text-base font-bold text-gray-800">{title}</h2>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 px-5 py-4 space-y-4 text-sm text-gray-700 leading-relaxed">
        {children}
      </div>
    </section>
  )
}

function FeatureList({ items }: { items: [string, string][] }) {
  return (
    <dl className="space-y-2">
      {items.map(([term, desc]) => (
        <div key={term} className="flex gap-2">
          <dt className="shrink-0 font-medium text-gray-800 w-36">{term}</dt>
          <dd className="text-gray-600">{desc}</dd>
        </div>
      ))}
    </dl>
  )
}

function Example({ title, steps }: { title: string; steps: string[] }) {
  return (
    <div className="bg-blue-50 rounded-lg px-4 py-3">
      <p className="text-xs font-semibold text-blue-700 mb-2">使用例: {title}</p>
      <ol className="space-y-1 text-sm text-blue-900 list-decimal list-inside">
        {steps.map((s, i) => <li key={i}>{s}</li>)}
      </ol>
    </div>
  )
}

function FlowExample({ title, steps }: {
  title: string
  steps: { label: string; desc: string }[]
}) {
  return (
    <div>
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">{title}</p>
      <ol className="space-y-2">
        {steps.map((s, i) => (
          <li key={i} className="flex gap-3 items-start">
            <span className="shrink-0 w-5 h-5 rounded-full bg-gray-200 text-gray-600 text-xs flex items-center justify-center font-medium mt-0.5">
              {i + 1}
            </span>
            <span>
              <span className="font-medium text-gray-800">{s.label}：</span>
              <span className="text-gray-600">{s.desc}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}
