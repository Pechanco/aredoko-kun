# あれどこ？探偵 テスト仕様書

## 目次

1. [概要](#概要)
2. [単体テスト](#単体テスト)
3. [E2Eテスト](#e2eテスト)
4. [テストデータ](#テストデータ)
5. [実行方法](#実行方法)

---

## 概要

### テスト対象
- **アプリケーション名**: あれどこ？探偵
- **機能**: 店舗商品位置案内・データ管理システム
- **技術スタック**: HTML + CSS + バニラJavaScript

### テスト方針
- **単体テスト**: 各関数・機能の個別動作確認
- **E2Eテスト**: ユーザーシナリオ全体の動作確認
- **ブラウザ対応**: Chrome, Safari, Edge

---

## 単体テスト

### 1. データ正規化・検索機能

#### 1.1 `normalizeInput()` 関数テスト

```javascript
// テストケース1: 基本的な正規化
expect(normalizeInput("アーレンキー")).toBe("アーレンキー");
expect(normalizeInput("あーれんきー")).toBe("アーレンキー"); // ひらがな→カタカナ
expect(normalizeInput("ALLEN KEY")).toBe("allenkey"); // 小文字化・空白除去

// テストケース2: 特殊文字・記号の除去
expect(normalizeInput("六角レンチ！？")).toBe("六角レンチ");
expect(normalizeInput("ハンマー　（大）")).toBe("ハンマー大");

// テストケース3: 長さ制限
expect(normalizeInput("a".repeat(100))).toHaveLength(60);

// テストケース4: 空文字・null処理
expect(normalizeInput("")).toBe("");
expect(normalizeInput(null)).toBe("");
expect(normalizeInput(undefined)).toBe("");
```

#### 1.2 `hiraToKata()` 関数テスト

```javascript
// ひらがな→カタカナ変換
expect(hiraToKata("あいうえお")).toBe("アイウエオ");
expect(hiraToKata("かなづち")).toBe("カナヅチ");
expect(hiraToKata("mixed かな text")).toBe("mixed カナ text");

// カタカナはそのまま
expect(hiraToKata("カタカナ")).toBe("カタカナ");
```

#### 1.3 `searchCategory()` 関数テスト

```javascript
// テスト用データ
const testData = [
    { category: "六角レンチ", synonyms: ["アーレンキー", "ヘックスキー"], shelf: 58, zone: "左奥", hint: "test", public: true },
    { category: "ハンマー", synonyms: ["かなづち", "金槌"], shelf: 57, zone: "左奥", hint: "test", public: true },
    { category: "ネジA", synonyms: ["木ネジ"], shelf: 45, zone: "中央", hint: "test", public: true },
    { category: "ネジB", synonyms: ["鉄ネジ"], shelf: 46, zone: "中央", hint: "test", public: true }
];

// 完全一致検索
expect(searchCategory("六角レンチ")).toHaveLength(1);
expect(searchCategory("六角レンチ")[0].category).toBe("六角レンチ");

// 同義語検索
expect(searchCategory("アーレンキー")).toHaveLength(1);
expect(searchCategory("アーレンキー")[0].category).toBe("六角レンチ");

// 部分一致検索
expect(searchCategory("ハンマ")).toHaveLength(1);
expect(searchCategory("レンチ")).toHaveLength(1);

// 複数ヒット
expect(searchCategory("ネジ")).toHaveLength(2);

// 未ヒット
expect(searchCategory("存在しない商品")).toHaveLength(0);

// ひらがな検索
expect(searchCategory("かなづち")).toHaveLength(1);
expect(searchCategory("かなづち")[0].category).toBe("ハンマー");
```

### 2. データ処理機能

#### 2.1 `parseCsv()` 関数テスト

```javascript
// 基本的なCSV解析
const basicCsv = `category,synonyms,shelf,zone,hint,public
六角レンチ,アーレンキー|ヘックスキー,58,左奥,案内文,TRUE`;

expect(parseCsv(basicCsv)).toEqual([
    ["category", "synonyms", "shelf", "zone", "hint", "public"],
    ["六角レンチ", "アーレンキー|ヘックスキー", "58", "左奥", "案内文", "TRUE"]
]);

// 引用符付きCSV
const quotedCsv = `"商品名","別名1|別名2","10","エリア","説明文","TRUE"`;
expect(parseCsv(quotedCsv)[0]).toEqual(["商品名", "別名1|別名2", "10", "エリア", "説明文", "TRUE"]);

// カンマを含むデータ
const commaInData = `"商品,名前","別名","10","エリア","説明,文","TRUE"`;
expect(parseCsv(commaInData)[0][0]).toBe("商品,名前");
expect(parseCsv(commaInData)[0][4]).toBe("説明,文");
```

#### 2.2 `validateAndTransformData()` 関数テスト

```javascript
// 有効なCSVデータ
const validCsvData = [
    ["category", "synonyms", "shelf", "zone", "hint", "public"],
    ["六角レンチ", "アーレンキー|ヘックスキー", "58", "左奥", "案内文", "TRUE"],
    ["ハンマー", "かなづち", "57", "左奥", "案内文", "FALSE"]
];

const result = validateAndTransformData(validCsvData, false);
expect(result).toHaveLength(2);
expect(result[0].category).toBe("六角レンチ");
expect(result[0].synonyms).toEqual(["アーレンキー", "ヘックスキー"]);
expect(result[0].shelf).toBe(58);
expect(result[0].public).toBe(true);
expect(result[1].public).toBe(false);

// 無効なデータのスキップ
const invalidCsvData = [
    ["category", "synonyms", "shelf", "zone", "hint", "public"],
    ["", "synonym", "58", "zone", "hint", "TRUE"], // category空
    ["商品", "synonym", "not_number", "zone", "hint", "TRUE"], // shelf非数値
    ["有効商品", "synonym", "59", "zone", "hint", "TRUE"] // 有効
];

const filteredResult = validateAndTransformData(invalidCsvData, false);
expect(filteredResult).toHaveLength(1);
expect(filteredResult[0].category).toBe("有効商品");
```

#### 2.3 `toBool()` 関数テスト

```javascript
// 真偽値変換
expect(toBool(true)).toBe(true);
expect(toBool(false)).toBe(false);
expect(toBool("TRUE")).toBe(true);
expect(toBool("true")).toBe(true);
expect(toBool("True")).toBe(true);
expect(toBool("FALSE")).toBe(false);
expect(toBool("false")).toBe(false);
expect(toBool("YES")).toBe(true);
expect(toBool("yes")).toBe(true);
expect(toBool("NO")).toBe(false);
expect(toBool("no")).toBe(false);
expect(toBool("1")).toBe(true);
expect(toBool("0")).toBe(false);
expect(toBool(1)).toBe(true);
expect(toBool(0)).toBe(false);
expect(toBool("")).toBe(false);
expect(toBool(null)).toBe(false);
expect(toBool(undefined)).toBe(false);
```

### 3. インデックス構築・検索

#### 3.1 `buildIndex()` 関数テスト

```javascript
const testData = [
    { category: "六角レンチ", synonyms: ["アーレンキー", "ヘックスキー"], shelf: 58, zone: "左奥", hint: "test", public: true }
];

const index = buildIndex(testData);
expect(index).toHaveLength(1);
expect(index[0].tokens).toContain("六角レンチ");
expect(index[0].tokens).toContain("アーレンキー");
expect(index[0].tokens).toContain("ヘックスキー");
expect(index[0].item).toEqual(testData[0]);
```

#### 3.2 `extractExamplesForAmbiguous()` 関数テスト

```javascript
const candidates = [
    { category: "木ネジ", synonyms: ["木用ネジ"], shelf: 45, zone: "中央", hint: "", public: true },
    { category: "鉄ネジ", synonyms: ["金属ネジ"], shelf: 46, zone: "中央", hint: "", public: true },
    { category: "タッピングネジ", synonyms: ["タッピング"], shelf: 47, zone: "中央", hint: "", public: true }
];

const examples = extractExamplesForAmbiguous(candidates, 3);
expect(examples).toHaveLength(3);
expect(examples).toContain("木ネジ");
expect(examples).toContain("鉄ネジ");
expect(examples).toContain("タッピングネジ");

// 制限数テスト
const limitedExamples = extractExamplesForAmbiguous(candidates, 2);
expect(limitedExamples).toHaveLength(2);
```

### 4. ユーティリティ関数

#### 4.1 `formatTime()` 関数テスト

```javascript
const testDate = new Date('2024-03-15T14:30:45');
expect(formatTime(testDate)).toBe("2024/03/15 14:30");

const testDate2 = new Date('2024-12-01T09:05:10');
expect(formatTime(testDate2)).toBe("2024/12/01 09:05");
```

#### 4.2 `escapeHtml()` 関数テスト

```javascript
expect(escapeHtml("<script>alert('xss')</script>")).toBe("&lt;script&gt;alert('xss')&lt;/script&gt;");
expect(escapeHtml("普通のテキスト")).toBe("普通のテキスト");
expect(escapeHtml("")).toBe("");
expect(escapeHtml(null)).toBe("");
```

---

## E2Eテスト

### 1. 基本検索機能

#### シナリオ1: 正常な商品検索
```markdown
**前提条件**: アプリが正常に起動し、デモデータが読み込まれている

**手順**:
1. アプリにアクセスする
2. 検索ボックスに「六角レンチ」と入力する
3. 送信ボタンをクリックまたはEnterキーを押す

**期待結果**:
- ユーザーメッセージ「六角レンチ」が右側に表示される
- ボット返答「「六角レンチ」は 58 番棚です。入口から直進、照明手前で左折。左奥です。」が左側に表示される
- チャット履歴が最下部にスクロールする
```

#### シナリオ2: 同義語による検索
```markdown
**手順**:
1. 検索ボックスに「アーレンキー」と入力する
2. 送信ボタンをクリックする

**期待結果**:
- ボット返答「「六角レンチ」は 58 番棚です。...」が表示される
- 同義語が正しく商品にマッピングされている
```

#### シナリオ3: ひらがな検索
```markdown
**手順**:
1. 検索ボックスに「かなづち」と入力する
2. Enterキーを押す

**期待結果**:
- ボット返答「「ハンマー」は 57 番棚です。工具通路の中ほどです。」が表示される
- ひらがながカタカナに正規化されて検索される
```

#### シナリオ4: 複数候補による曖昧検索
```markdown
**前提条件**: 「ネジA」「ネジB」など複数のネジ関連商品が登録されている

**手順**:
1. 検索ボックスに「ネジ」と入力する
2. 送信ボタンをクリックする

**期待結果**:
- ボット返答「ネジは売場が複数あります。どの種類でしょうか？（例：木ネジ／鉄ネジ／タッピング）」が表示される
- 候補の例が3つ以内で表示される
```

#### シナリオ5: 未命中検索
```markdown
**手順**:
1. 検索ボックスに「存在しない商品」と入力する
2. 送信ボタンをクリックする

**期待結果**:
- ボット返答「うまく見つけられませんでした。品名・用途でお試しください（例：ハンマー／軍手／洗剤）。お急ぎの方はスタッフにお声がけください。」が表示される
```

### 2. UI・UX機能

#### シナリオ6: 入力制限
```markdown
**手順**:
1. 検索ボックスに61文字以上の文字列を入力する
2. 送信ボタンをクリックする

**期待結果**:
- 「入力は60文字以内でお願いします」のトースト通知が表示される
- 検索は実行されない
```

#### シナリオ7: 空文字入力
```markdown
**手順**:
1. 検索ボックスを空のままにする
2. 送信ボタンをクリックする

**期待結果**:
- 何も実行されない
- 送信ボタンが無効化されている
```

#### シナリオ8: Enterキー送信
```markdown
**手順**:
1. 検索ボックスに「ハンマー」と入力する
2. Enterキーを押す

**期待結果**:
- 送信ボタンクリックと同じ動作をする
- 検索が実行される
```

### 3. データ再読み込み機能

#### シナリオ9: データ再読み込み（オンライン失敗）
```markdown
**手順**:
1. 「データ再読み込み」ボタンをクリックする
2. オンライン取得が失敗する環境で実行

**期待結果**:
- ボタンが「読み込み中...」に変わり、無効化される
- 「オンライン取得に失敗、ローカルデータを使用」のトースト通知が表示される
- ボタンが元の状態に戻る
```

### 4. 管理者機能

#### シナリオ10: 管理者パネル表示
```markdown
**手順**:
1. 画面下部の青い⚙️ボタンをクリックする

**期待結果**:
- 管理者パネルがフルスクリーンで表示される
- チャット入力エリアが非表示になる
- 商品リストが表示される（デモデータ5件）
- 「新規追加」「CSV読み込み」「CSV出力」「閉じる」ボタンが表示される
```

#### シナリオ11: 新規商品追加
```markdown
**手順**:
1. 管理者パネルで「➕ 新規追加」ボタンをクリックする
2. 商品編集モーダルが表示される
3. 以下を入力:
   - 商品名: 「テスト商品」
   - 同義語: 「テスト|試験商品」
   - 棚番号: 「999」
   - エリア: 「テストエリア」
   - 案内文: 「テスト用の案内文です」
   - 公開する: チェック
4. 「保存」ボタンをクリックする

**期待結果**:
- モーダルが閉じる
- 「商品を追加しました」のトースト通知が表示される
- 商品リストに新商品が表示される
- 管理者パネルを閉じて検索すると新商品が検索できる
```

#### シナリオ12: 商品編集
```markdown
**手順**:
1. 管理者パネルで任意の商品の「編集」ボタンをクリックする
2. 商品名を変更する
3. 「保存」ボタンをクリックする

**期待結果**:
- 「商品を更新しました」のトースト通知が表示される
- 商品リストに変更が反映される
- 変更後の商品名で検索できる
```

#### シナリオ13: 商品削除
```markdown
**手順**:
1. 管理者パネルで任意の商品の「削除」ボタンをクリックする
2. 確認ダイアログで「OK」をクリックする

**期待結果**:
- 商品がリストから削除される
- 「商品を削除しました」のトースト通知が表示される
- 削除した商品は検索できなくなる
```

#### シナリオ14: CSV出力
```markdown
**前提条件**: 商品データが1件以上存在する

**手順**:
1. 管理者パネルで「💾 CSV出力」ボタンをクリックする

**期待結果**:
- CSVファイルのダウンロードが開始される
- ファイル名形式: `store_data_storeA_2024-03-15.csv`
- 「CSVファイルをダウンロードしました」のトースト通知が表示される
- ダウンロードしたCSVファイルを開くと正しいフォーマットでデータが出力されている
```

#### シナリオ15: CSV読み込み
```markdown
**前提条件**: 有効なCSVファイルが準備されている

**手順**:
1. 管理者パネルで「📄 CSV読み込み」ボタンをクリックする
2. ファイル選択ダイアログが開く
3. CSVファイルを選択する

**期待結果**:
- 「○件のデータを読み込みました」のトースト通知が表示される
- 読み込まれたデータが商品リストに表示される
- 既存データは置き換えられる
- 新しいデータで検索できる
```

### 5. レスポンシブ・ブラウザ対応

#### シナリオ16: モバイル表示
```markdown
**手順**:
1. ブラウザの幅を768px以下に縮める
2. 各機能を操作する

**期待結果**:
- レイアウトがモバイル用に調整される
- 管理者パネルの商品情報が縦並びになる
- ボタンサイズが48px以上でタップしやすい
- 文字が読みやすいサイズで表示される
```

#### シナリオ17: 複数ブラウザ対応
```markdown
**手順**:
1. Chrome、Safari、Edge で同じ操作を実行する
2. 基本的な検索機能を確認する
3. 管理者機能を確認する

**期待結果**:
- すべてのブラウザで同じ動作をする
- CSSレイアウトが正しく表示される
- JavaScript機能が正常に動作する
```

### 6. パフォーマンス・エラーハンドリング

#### シナリオ18: 大量データ処理
```markdown
**前提条件**: 1000件以上のデータがある環境

**手順**:
1. 検索機能を使用する
2. 管理者パネルを開く

**期待結果**:
- 検索レスポンスが1秒以内
- 管理者パネルの表示が2秒以内
- ブラウザがフリーズしない
```

#### シナリオ19: ネットワークエラー処理
```markdown
**手順**:
1. ネットワークを無効にする
2. 「データ再読み込み」ボタンをクリックする

**期待結果**:
- 「データ取得に失敗、デモデータを使用」のトースト通知が表示される
- アプリは継続して使用できる
- デモデータで検索機能が動作する
```

#### シナリオ20: 不正なCSVファイル読み込み
```markdown
**手順**:
1. 管理者パネルで「CSV読み込み」をクリック
2. 不正な形式のCSVファイルを選択する

**期待結果**:
- 「CSVファイルの読み込みに失敗しました」のトースト通知が表示される
- 既存データは保持される
- アプリがクラッシュしない
```

---

## テストデータ

### 基本テストデータ

```csv
category,synonyms,shelf,zone,hint,public
六角レンチ,アーレンキー|ヘックスキー|六角棒スパナ,58,左奥,入口から直進、照明手前で左折。左奥です。,TRUE
ハンマー,かなづち|金槌,57,左奥,工具通路の中ほどです。,TRUE
軍手,作業手袋|手袋,12,中央左,作業用品エリアの左寄りです。,TRUE
木ネジ,木用ネジ|ウッドスクリュー,45,中央,DIYコーナーの左側です。,TRUE
鉄ネジ,金属ネジ|メタルスクリュー,46,中央,DIYコーナーの右側です。,TRUE
タッピングネジ,タッピング|セルフタッピング,47,中央,ネジ売場の奥側です。,TRUE
非公開商品,テスト,99,テスト,テスト用商品,FALSE
```

### エラーケース用テストデータ

```csv
category,synonyms,shelf,zone,hint,public
,同義語あり,10,エリア,ヒント,TRUE
カテゴリあり,同義語,not_number,エリア,ヒント,TRUE
カテゴリあり,同義語,,エリア,ヒント,TRUE
有効商品,有効同義語,50,有効エリア,有効ヒント,TRUE
```

### 大量データテスト用

```javascript
// 1000件のテストデータを生成するスクリプト
function generateLargeTestData() {
    const data = [];
    for (let i = 1; i <= 1000; i++) {
        data.push({
            category: `商品${i}`,
            synonyms: [`別名${i}A`, `別名${i}B`],
            shelf: i,
            zone: `エリア${Math.floor(i/100)}`,
            hint: `商品${i}の案内文です。`,
            public: true
        });
    }
    return data;
}
```

---

## 実行方法

### 単体テスト実行

```bash
# Jest等のテストフレームワークを使用する場合
npm test

# または手動でブラウザコンソールでテスト関数を実行
```

### E2Eテスト実行

```bash
# Playwright使用例
npx playwright test

# Cypress使用例
npx cypress run

# または手動でシナリオに沿って操作
```

### テスト環境準備

```bash
# ローカルサーバー起動
node server.js

# ブラウザでアクセス
open http://localhost:8000
```

### レポート作成

- テスト実行結果をスクリーンショット付きで記録
- 失敗したテストケースの詳細を記録
- パフォーマンス測定結果を記録

---

## 備考

### テスト実行頻度
- **単体テスト**: コード変更時に毎回実行
- **E2Eテスト**: リリース前に全シナリオ実行
- **回帰テスト**: 週1回の定期実行

### 品質基準
- **単体テスト**: カバレッジ90%以上
- **E2Eテスト**: 全シナリオ成功
- **パフォーマンス**: 検索レスポンス1秒以内

### 課題・改善点
- 自動テストフレームワークの導入検討
- CI/CDパイプラインでの自動実行
- クロスブラウザテストの自動化