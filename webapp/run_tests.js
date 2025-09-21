// Node.js用テストランナー
console.log('🧪 あれどこ？探偵 テスト実行中...\n');

// テスト対象関数の実装
function hiraToKata(str) {
    return str.replace(/[\u3042-\u3096]/g, function(match) {
        return String.fromCharCode(match.charCodeAt(0) + 0x60);
    });
}

function normalizeInput(input) {
    if (!input) return '';
    
    let normalized = input.normalize('NFKC');
    normalized = normalized.toLowerCase();
    normalized = hiraToKata(normalized);
    normalized = normalized.replace(/[^\w\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/g, '');
    return normalized.slice(0, 60);
}

function toBool(value) {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'number') return value !== 0;
    if (typeof value === 'string') {
        const lower = value.toLowerCase().trim();
        return lower === 'true' || lower === 'yes' || lower === '1';
    }
    return false;
}

// 簡易アサーション関数
function assertEquals(actual, expected, message) {
    if (actual === expected) {
        console.log(`✅ PASS: ${message}`);
        return true;
    } else {
        console.log(`❌ FAIL: ${message}`);
        console.log(`   Expected: ${JSON.stringify(expected)}`);
        console.log(`   Actual:   ${JSON.stringify(actual)}`);
        return false;
    }
}

function assertArrayEquals(actual, expected, message) {
    if (JSON.stringify(actual) === JSON.stringify(expected)) {
        console.log(`✅ PASS: ${message}`);
        return true;
    } else {
        console.log(`❌ FAIL: ${message}`);
        console.log(`   Expected: ${JSON.stringify(expected)}`);
        console.log(`   Actual:   ${JSON.stringify(actual)}`);
        return false;
    }
}

// テスト実行
let passCount = 0;
let failCount = 0;

function runTest(testName, testFn) {
    console.log(`\n🧪 ${testName}`);
    console.log('─'.repeat(50));
    const initialPass = passCount;
    testFn();
    const testsInGroup = (passCount + failCount) - initialPass;
    console.log(`📊 テスト完了: ${testsInGroup}件実行`);
}

// 1. normalizeInput テスト
runTest('normalizeInput() 関数テスト', () => {
    if (assertEquals(normalizeInput("アーレンキー"), "アーレンキー", "カタカナはそのまま")) passCount++;
    else failCount++;
    
    if (assertEquals(normalizeInput("あーれんきー"), "アーレンキー", "ひらがな→カタカナ変換")) passCount++;
    else failCount++;
    
    if (assertEquals(normalizeInput("ALLEN KEY"), "allenkey", "英語小文字化・空白除去")) passCount++;
    else failCount++;
    
    if (assertEquals(normalizeInput("六角レンチ！？"), "六角レンチ", "記号除去")) passCount++;
    else failCount++;
    
    if (assertEquals(normalizeInput("a".repeat(100)).length, 60, "長さ制限")) passCount++;
    else failCount++;
    
    if (assertEquals(normalizeInput(""), "", "空文字処理")) passCount++;
    else failCount++;
    
    if (assertEquals(normalizeInput(null), "", "null処理")) passCount++;
    else failCount++;
});

// 2. hiraToKata テスト
runTest('hiraToKata() 関数テスト', () => {
    if (assertEquals(hiraToKata("あいうえお"), "アイウエオ", "基本的なひらがな変換")) passCount++;
    else failCount++;
    
    if (assertEquals(hiraToKata("かなづち"), "カナヅチ", "濁音変換")) passCount++;
    else failCount++;
    
    if (assertEquals(hiraToKata("カタカナ"), "カタカナ", "カタカナはそのまま")) passCount++;
    else failCount++;
    
    if (assertEquals(hiraToKata("mixed かな text"), "mixed カナ text", "混在文字列")) passCount++;
    else failCount++;
});

// 3. toBool テスト
runTest('toBool() 関数テスト', () => {
    if (assertEquals(toBool(true), true, "boolean true")) passCount++;
    else failCount++;
    
    if (assertEquals(toBool(false), false, "boolean false")) passCount++;
    else failCount++;
    
    if (assertEquals(toBool("TRUE"), true, "文字列 TRUE")) passCount++;
    else failCount++;
    
    if (assertEquals(toBool("false"), false, "文字列 false")) passCount++;
    else failCount++;
    
    if (assertEquals(toBool("YES"), true, "文字列 YES")) passCount++;
    else failCount++;
    
    if (assertEquals(toBool("1"), true, "文字列 1")) passCount++;
    else failCount++;
    
    if (assertEquals(toBool("0"), false, "文字列 0")) passCount++;
    else failCount++;
    
    if (assertEquals(toBool(1), true, "数値 1")) passCount++;
    else failCount++;
    
    if (assertEquals(toBool(0), false, "数値 0")) passCount++;
    else failCount++;
    
    if (assertEquals(toBool(""), false, "空文字")) passCount++;
    else failCount++;
    
    if (assertEquals(toBool(null), false, "null")) passCount++;
    else failCount++;
});

// 4. パフォーマンステスト
runTest('パフォーマンステスト', () => {
    const startTime = Date.now();
    
    // 1000回の正規化処理
    for (let i = 0; i < 1000; i++) {
        normalizeInput(`テスト商品${i}の正規化処理`);
    }
    
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    console.log(`⏱️  1000回の正規化処理時間: ${duration}ms`);
    
    if (duration < 100) {
        console.log(`✅ PASS: パフォーマンス良好 (${duration}ms < 100ms)`);
        passCount++;
    } else {
        console.log(`❌ FAIL: パフォーマンス不足 (${duration}ms >= 100ms)`);
        failCount++;
    }
});

// 5. エッジケーステスト
runTest('エッジケーステスト', () => {
    // 極端に長い文字列
    const longString = "極端に長い文字列".repeat(50);
    const normalized = normalizeInput(longString);
    if (assertEquals(normalized.length <= 60, true, "極端に長い文字列の制限")) passCount++;
    else failCount++;
    
    // 特殊文字のみ
    if (assertEquals(normalizeInput("!@#$%^&*()"), "", "特殊文字のみの文字列")) passCount++;
    else failCount++;
    
    // 空白のみ
    if (assertEquals(normalizeInput("   　　　"), "", "空白のみの文字列")) passCount++;
    else failCount++;
    
    // Unicode文字
    if (assertEquals(normalizeInput("🔧🔨⚙️"), "", "絵文字文字列")) passCount++;
    else failCount++;
});

// 結果サマリー
console.log('\n' + '='.repeat(60));
console.log('📊 テスト実行結果サマリー');
console.log('='.repeat(60));
console.log(`✅ 成功: ${passCount}件`);
console.log(`❌ 失敗: ${failCount}件`);
console.log(`📈 成功率: ${Math.round((passCount / (passCount + failCount)) * 100)}%`);

if (failCount === 0) {
    console.log('\n🎉 全てのテストが成功しました！');
} else {
    console.log(`\n⚠️  ${failCount}件のテストが失敗しました。`);
}

console.log('\n✨ テスト実行完了');