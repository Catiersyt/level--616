const researchPages = {
  shade: {
    n: '實體觀測檔案',
    l: 1,
    h: () => `<h2>白日之影</h2>
<div class="dh"><span>M.E.G.CN　隱密實體檔案</span><span>檔案編號　L-616-E01</span><span>最後更新　20██/12/27</span></div>
<table class="rt">
<tr class="sec"><th colspan="2">一、基本資料</th></tr>
<tr><th>實體名稱</th><td>白日之影</td></tr>
<tr><th>暱稱</th><td><span class="keep">${named ? 'Shade' : '█████'}</span></td></tr>
<tr><th>分類</th><td>隱密實體（個體）</td></tr>
<tr><th>性質</th><td>樓層共生型異常存在</td></tr>
<tr><th>摘要</th><td>與 Level -616 共生的隱密實體，被視為盲區的運作核心。</td></tr>
<tr class="sec"><th colspan="2">二、範圍與威脅</th></tr>
<tr><th>主要活動範圍</th><td>${L('home', 'Level -616')}</td></tr>
<tr><th>其他區域</th><td>樓層外僅留有陰影顯現與通訊干涉的零星紀錄，實際界線未明。</td></tr>
<tr><th>威脅評估</th><td>尚未正式分級。</td></tr>
<tr><th>日常觀測</th><td>通常不主動攻擊一般流浪者。</td></tr>
<tr><th>特殊情況</th><td>僅在樓層核心結構遭蓄意破壞時出現大規模反制（見附件 E）。</td></tr>
</table>

<h3>三、附件</h3>
<p class="xn">以下各附件分別摘自不同類別的檔案，僅列出與本實體相關的段落；完整內容以原檔為準。</p>

<details id="sh-desc"><summary><span class="sum-code">附件 A</span>概述與形態<span class="srcs">研究報告</span></summary>
<div class="xh"><span><b>來源</b>　RD-616-01　研究部・實體觀測彙編</span><span><b>類別</b>　研究報告</span><span><b>擷取</b>　第一章（節錄）</span></div>
<table class="rt">
<tr class="sec"><th colspan="2">概述</th></tr>
<tr><th>定位</th><td>歷次觀測顯示，樓層空間重組、規則變動與該實體的活動高度同步，研究部因而將其列為盲區的運作核心。</td></tr>
<tr><th>互動方式</th><td>平時極少以完整形體現身，多半借空間變形、異常設備、對講機雜訊或牆角陰影介入現場。Level -616 內近似實驗室的房間配置與規則（見${L('space', '空間結構')}、${L('rules', '房間規則')}），均由其搭建與微調。</td></tr>
<tr><th>行為傾向</th><td>反覆將進入者置於限時、二選一或資訊不全的處境中，並會依當場反應臨時改動房間條件；動機不明，暫推測與觀察人類決策有關。</td></tr>
<tr><th>主要爭議</th><td>它在 Level -616 之外，是否還擁有獨立存在的本體。</td></tr>
<tr class="sec"><th colspan="2">形態與生理</th></tr>
<tr><th>平時形態</th><td>沒有固定邊界的深黑色陰影，輪廓會緩慢流動。</td></tr>
<tr><th>交流時形態</th><td>偶爾會聚合成近似人形的剪影，但五官與四肢始終模糊、難以定焦。</td></tr>
<tr><th>聲音</th><td>可直接在空氣、牆體或設備中成聲，不依賴任何發聲器官。</td></tr>
<tr><th>內部結構</th><td>查無器官、骨骼與循環系統，至今亦未採集到任何可分析的實體組織。</td></tr>
</table>
<p class="xe">—— 摘錄結束 ——</p></details>

<details id="sh-abil"><summary><span class="sum-code">附件 B</span>能力<span class="srcs">評估表</span></summary>
<div class="xh"><span><b>來源</b>　RD-616-02　研究部・異常表現評估表</span><span><b>類別</b>　評估表</span><span><b>擷取</b>　C-01～C-10</span></div>
<p class="xn"><b>備註</b>：以下異常表現多來自間接觀測與事後回推，不能完全排除樓層自身機制的疊加影響。</p>
<table class="rt hc">
<thead><tr><th>編號</th><th>項目</th><th>紀錄</th></tr></thead>
<tr data-fx><td class="c">C-01</td><td><b>空間干涉</b><span class="sc">Level -616</span></td><td>走廊延伸、門扉移位與出口開關；研究組將「空間結構」所載無外力下的通道重組與測距偏移歸入此項。</td></tr>
<tr data-fx><td class="c">C-02</td><td><b>環境調整</b><span class="sc">Level -616</span></td><td>燈光調暗、叫號機改口、計時器停擺，甚至地板改變軟硬度；多數發生於無人操作或受試者情緒劇烈波動之際。</td></tr>
<tr data-fx><td class="c">C-03</td><td><b>遠距察覺</b><span class="sc">範圍未明</span></td><td>樓層曾多次對隊伍私下的隱瞞或未說出口的猶豫作出回應（見 O-03），顯示其能隔空捕捉場內動向，只是解析度與死角不明。</td></tr>
<tr data-fx><td class="c">C-04</td><td><b>陰影顯現</b><span class="sc">零星跨區域紀錄</span></td><td>黑色形體曾出現在不同角落的陰影中，甚至跨出盲區短暫留痕；目前未見照片或錄影成為媒介，亦非無條件傳送。</td></tr>
<tr data-fx><td class="c">C-05</td><td><b>通訊干涉</b><span class="sc">設備媒介</span></td><td>無線電與對講機在無訊號區仍會收到清晰語音，或於無人操作時自行錄音；顯然依附既有電路與頻道運作。</td></tr>
<tr data-fx><td class="c">C-06</td><td><b>資訊接觸</b><span class="sc">網路媒介？</span></td><td>少數對話流露出對後室公開論壇用語與事件的熟悉感，取得途徑與即時性均成謎。</td></tr>
<tr data-fx><td class="c">C-07</td><td><b>聲音模仿</b><span class="sc">範圍未明</span></td><td>能精準復刻熟悉對象的音色、語癖乃至換氣聲，現行聲紋比對設備亦無法分辨；對應限制另見附件 C。</td></tr>
<tr data-fx><td class="c">C-08</td><td><b>形態變化</b><span class="sc">觀測有限</span></td><td>平時為貼地移動的陰影或模糊人形，在崩解現場則曾觀測到向外刺出的尖銳暗影；外顯形態會隨情況改變。</td></tr>
<tr data-fx><td class="c">C-09</td><td><b>靈魂干涉</b><span class="sc">高風險・條件未明</span></td><td>機密個案提及非外傷性的劇痛與身心錯位感，醫療儀器查無生理損傷。觸發門檻疑似與特定深度連結有關，極罕見於一般接觸。</td></tr>
<tr data-fx><td class="c">C-10</td><td><b>共生維持</b><span class="sc">Level -616</span></td><td>多起觀測顯示，樓層結構出現劇烈波動前後，各房間的規則反應與實體回應速度亦同步遲鈍數秒，兩者穩定度疑似相連。</td></tr>
</table>
<p class="xe">—— 摘錄結束 ——</p></details>

<details id="sh-limit"><summary><span class="sum-code">附件 C</span>限制、代價與選擇<span class="srcs">研究備忘</span></summary>
<div class="xh"><span><b>來源</b>　RD-616-03　研究部・限制條件摘要</span><span><b>類別</b>　研究備忘</span><span><b>擷取</b>　第二至四節（節錄）</span></div>
<table class="rt">
<tr class="sec"><th colspan="2">已知限制</th></tr>
<tr><th>範圍</th><td>絕大多數干涉集中於 Level -616 內部；跨出盲區的零星個案未見大規模空間改寫，影響強度明顯受限。</td></tr>
<tr><th>對人類</th><td>常規接觸下無法讀心，也不能複製一般進入者的記憶、思考慣性與人格。</td></tr>
<tr><th>對結果</th><td>介入上限僅止於停止樓層裝置與重開出口，無法逆轉已發生的物理傷勢或死亡。</td></tr>
<tr><th>依賴媒介</th><td>通訊與外界資訊均須仰賴既有設備或網路；斷絕媒介後便無法跨區聯繫。</td></tr>
<tr><th>多區域控制</th><td>同時維持多間高複雜度房間時，部分區域會出現延遲、失準或規則殘缺。</td></tr>
<tr class="sec"><th colspan="2">與樓層的連動</th></tr>
<tr><th>代價</th><td>它無法脫離樓層結構的波動影響；根基受損時的連鎖失控另見附件 E，目前仍無法確認根基徹底毀壞是否會導致實體跟著消亡。</td></tr>
<tr class="sec"><th colspan="2">理解與選擇</th></tr>
<tr><th>認知盲點</th><td>從歷次接觸來看，它對日常物品的既定用途（見${L('space', '空間結構')}）、姓名為何不可隨意替換，以及人類為何會因非致命疼痛而抗拒，至今仍常出現誤判。</td></tr>
<tr><th>停止行為</th><td>面對「我不想繼續了」（${L('exp', 'EX-03')}）、沉默拒答（${L('exp', 'EX-11')}）或隊伍自行宣告結束（${L('exp', 'EX-06')}），它如今多半會選擇收手開門；這與早期無視拒絕強行推進的作風（${L('f1', '早期危險評估')}）截然不同。它已能依口頭要求中止行動，但是否真正理解拒絕的原因，尚無定論。</td></tr>
</table>
<p class="xe">—— 摘錄結束 ——</p></details>

<details id="sh-beh"><summary><span class="sum-code">附件 D</span>行為與應對<span class="srcs">操作須知</span></summary>
<div class="xh"><span><b>來源</b>　OP-616-01　探索者應對手冊（第二版）</span><span><b>類別</b>　操作須知</span><span><b>擷取</b>　實體章節</span></div>
<table class="rt">
<tr class="sec"><th colspan="2">行為</th></tr>
<tr><th>風險</th><td>現場風險多源自雙方對傷害、邊界與物件用途的認知落差（見附件 C）。</td></tr>
<tr><th>日常行為</th><td>平時以觀察、出題與微調空間為主，極少直接動手；即便它表現出退讓或好奇，現場仍須維持基本警戒。</td></tr>
<tr><th>威脅形式</th><td>施壓手段以改寫條件、延長異常或隱藏出口為主；涉及根基破壞之全面敵對處置另見附件 E。</td></tr>
<tr class="sec"><th colspan="2">遭遇時的應對方式</th></tr>
<tr><th>平時</th><td>勿刻意挑釁，嚴禁破壞房間設備與牆體結構。</td></tr>
<tr><th>規則改變</th><td>房間異動時，先停止推進並重新確認出口位置（見${L('rules', '房間規則')}、${L('base', '基地・出入口')}）。</td></tr>
<tr><th>精神干擾</th><td>若出現明顯解離、幻聽或感官錯置，直接口頭要求停止並盡速撤離。</td></tr>
<tr><th>大規模崩解</th><td>一旦地面錯位或燈管劇烈閃爍，立刻停止任何破壞行為並尋找撤離路線。</td></tr>
<tr><th>它親自現身</th><td>若實體直接顯形施壓，不要正面交火。物理武器只會穿過它，反而會被視為持續敵意。</td></tr>
<tr><th>遇見探員</th><td>若於現場遇見正在交涉的 M.E.G.CN 探員，請配合其撤離引導，切勿插手對話。他熟悉樓層異常並能進行有限交涉，但並無權限「控制」實體。</td></tr>
</table>
<p class="xe">—— 摘錄結束 ——</p></details>

<details id="sh-event"><summary><span class="sum-code">附件 E</span>根基與崩解<span class="srcs">事件簡報</span></summary>
<div class="xh"><span><b>來源</b>　IR-616-01　根基事件簡報（公開版）</span><span><b>類別</b>　事件簡報</span><span><b>擷取</b>　背景與影響</span></div>
<table class="rt">
<tr><th>根基</th><td>維繫盲區運作的核心結構，直接牽動實體的存續狀態；一旦受威脅，實體將優先護住根基（連動限制見附件 C）。</td></tr>
<tr><th>崩解</th><td>根基重創時，實體將停止常規觀察並轉為全面敵對狀態；空間崩解經過與現場處置列為機密（見${L('inc', '根基事件')}）。</td></tr>
</table>
<p class="xe">—— 摘錄結束 ——</p></details>

<details id="sh-disc"><summary><span class="sum-code">附件 F</span>發現與研究<span class="srcs">研究日誌</span></summary>
<div class="xh"><span><b>來源</b>　RD-616-04　研究部・實體研究日誌</span><span><b>類別</b>　研究日誌</span><span><b>擷取</b>　歷次彙整（節錄）</span></div>
<table class="rt">
<tr><th>發現</th><td>白日之影與盲區異常幾乎同時出現在最早的口述裡，誰先誰後早已無從考據。從早期探索隊反覆回報「空房裡有視線」（見${L('exp', '探索紀錄')}），到後續證實它能以語言直接對談，M.E.G.CN 才正式將其列入隱密實體名冊。最初接觸的原始紀錄列為機密。</td></tr>
<tr><th>特殊關係</th><td>回溯前年度出勤紀錄時發現，樓層危險度開始下滑的區間，剛好和一名 M.E.G.CN 前線探員頻繁進出盲區的時期重合；雙方實際接觸內容列為機密（見${L('fc', '契約與人員紀錄')}）。</td></tr>
<tr><th>研究備註</th><td>它對特定對象有明確的保護傾向，但衡量代價的方式和人類截然不同。若共生假說屬實，試圖摧毀盲區只會迫使它全面反擊。</td></tr>
</table>
<p class="xe">—— 摘錄結束 ——</p></details>

<details id="sh-view"><summary><span class="sum-code">附件 G</span>各方觀點<span class="srcs">訪談與回報</span></summary>
<div class="xh"><span><b>來源</b>　IV-616-00　訪談與回報彙編</span><span><b>類別</b>　口述・回報</span><span><b>擷取</b>　與本實體相關者</span></div>
<table class="rt hc">
<thead><tr><th>編號</th><th>身分</th><th>陳述</th></tr></thead>
<tr><td class="c">R-03</td><td>研究員<span class="sc">行為組</span></td><td>「它似乎更在意人類如何作出決定。${L('exp', 'EX-11')}與${L('exp', 'EX-03')}之後，我們已經很難把沉默與拒絕當成失敗。」</td></tr>
<tr><td class="c">R-07</td><td>研究員<span class="sc">空間組</span></td><td>「功能錯置可能只是把『用途』當成可調整的參數。根基受損後，房間配置似乎也會變得遲鈍；但這兩者是否直接相關，還不能確定。」</td></tr>
<tr><td class="c">A-22</td><td>探員<span class="sc">救援小隊</span></td><td>「進去前有人說它通常不主動攻擊，但那種被看著的感覺很差。後來我發現，只要停下來認真看房間，那種感覺就會輕一些。我不確定這是不是錯覺。」</td></tr>
<tr><td class="c">W-01</td><td>流浪者</td><td>「它問我為什麼不走，我說我在等同伴。然後多了一扇門。我到現在還不知道該不該謝謝它。」（見${L('exp', 'EX-15')}）</td></tr>
<tr><td class="c">W-02</td><td>流浪者</td><td>「前面那間差點要了我的命，下一間卻擺了床跟熱水。我到現在還搞不懂這到底是不是同一個東西搞出來的。」</td></tr>
<tr><td class="c">W-03</td><td>流浪者</td><td>「以前倒數歸零，我朋友沒有出來。現在大家都說它變了。如果它變了，那以前的呢？」</td></tr>
</table>
<p class="xe">—— 摘錄結束 ——</p></details>

<details id="sh-apx"><summary><span class="sum-code">附件 H</span>觀測紀錄<span class="srcs">觀測日誌</span></summary>
<div class="xh"><span><b>來源</b>　OB-616-00　現象觀測日誌</span><span><b>類別</b>　觀測日誌</span><span><b>擷取</b>　補充觀測、O-01～O-05、接觸索引</span></div>
<table class="rt">
<tr class="sec"><th colspan="2">補充觀測</th></tr>
<tr><th>簡短回應</th><td>有流浪者完成任務後聽見「完成了。」，迷路時看見一扇原本不存在的門並聽見「這邊。」；亦有人聽過「結束了。」。這些都是它對流浪者的簡短回應。</td></tr>
</table>
<table class="rt hc">
<thead><tr><th>編號</th><th>日期</th><th>紀錄</th></tr></thead>
<tr><td class="c">O-01</td><td class="c">20██/02/25<span class="sc">今年度</span></td><td>一名探索者獨自等待出口，向空房間問：「有人在嗎？」約十秒後，擴音設備回答：「有。」他再問對方是誰，設備不再發聲。</td></tr>
<tr><td class="c">O-02</td><td class="c">20██/06/08<span class="sc">今年度</span></td><td>試煉結束後，封閉的牆面出現一扇門，門後只有無法辨識的黑暗。隊伍沒有進入，約三分鐘後門自行關閉。</td></tr>
<tr><td class="c">O-03</td><td class="c">20██/08/12<span class="sc">今年度</span></td><td>某隊完成試煉後，牆面出現新文字：「你們剛才為什麼沒有告訴他？」該隊確實發生過資訊隱瞞，但未曾在房間內公開討論。</td></tr>
<tr><td class="c">O-04</td><td class="c">20██/09/30<span class="sc">今年度</span></td><td>無人進入期間，測繪組無人機曾誤闖一處無編號空房，拍到牆面僅鋪設半幅、數扇無框門板靠牆排列，房間中央獨置一張木椅；錄影第二十分鐘時，右側門框在無外力下自行校正回水平位置。全程未見任何探索者，亦無試煉裝置運作。</td></tr>
<tr><td class="c">O-05</td><td class="c">20██/11/10<span class="sc">今年度</span></td><td>一名單人流浪者在觀察房內以粉筆在地上畫出半張樓層草圖後停筆靜坐。二十分鐘後，對面牆角自行浮出一條與草圖不符的細線，似在修正轉角角度；該流浪者搖頭改回原畫法後，牆面細線退去，右側出口隨即開啟。</td></tr>
</table>
<table class="rt">
<tr class="sec"><th colspan="2">接觸紀錄索引</th></tr>
<tr><th>說明</th><td>除上述 O-01～O-05 外，下列聲音或文字也出自白日之影。</td></tr>
<tr><th>索引</th><td>I-02 空白紀錄器：離開房間後自動生成的十秒內音訊；EX-04：螢幕追問「為什麼？」；EX-11：紙上寫下「可以。」；EX-12：牆面「你們不需要說實話。」；EX-03：「可以。」；EX-07：「知道了。」；EX-06：紙上「你們已經完成了。」。</td></tr>
<tr><th>共同特徵</th><td>簡短、直接，沒有寒暄，似乎不熟悉人類的日常社交與隱含意義。常在人出現決策、沉默、放棄或求助的時刻發聲，回應之後多半伴隨出口開啟或規則停止。</td></tr>
</table>
<p class="xe">—— 摘錄結束 ——</p></details>

<details id="sh-files"><summary><span class="sum-code">附件 I</span>相關檔案<span class="srcs">索引</span></summary>
<div class="xh"><span><b>來源</b>　本檔案索引</span><span><b>類別</b>　檔案索引</span></div>
<table class="rt hc">
<thead><tr><th>檔案</th><th>名稱</th><th>相關頁面</th></tr></thead>
<tr><td class="c">檔案 1</td><td>非公開音訊——人類行為指導紀錄</td><td>${L('rec', 'I-05 行為矯正錄音', 'I-05/01')}・${L('rec', '通訊紀錄 02', '02')}・${L('rec', '通訊紀錄 P-02', 'P-02')}</td></tr>
<tr><td class="c">檔案 2</td><td>Level -616 實驗環境與異常現象紀錄</td><td>${L('space', '空間結構')}・${L('rules', '房間規則')}・${L('anom', '特殊物品與特殊狀態')}・${L('exp', '探索紀錄')}</td></tr>
<tr><td class="c">檔案 3</td><td>特殊事件紀錄——Level -616 根基崩解與實體介入</td><td>${L('inc', '根基事件')}・${L('rec', '通訊紀錄 06', '06')}・${L('hist', '樓層歷史')}</td></tr>
</table></details>

<p class="dk-note">我把這些收在一起，比較好找。</p>
<div class="card">未歸檔旁註：曾有探員在私人筆記裡，用一個五個字母的英文單字稱呼本實體，意近「影子」。組織未採用該稱呼，正式檔案一律記作「白日之影」。</div>`,
  },
  hist: {
    n: '樓層歷史',
    l: 1,
    h: () => `<h2>樓層歷史</h2>
<p>依時間順序整理。危險機制、傷亡案例與研究部判斷見${L('f1', '早期危險評估')}。歷史最高評估為 Class 5；資料由 M.E.G.CN 康幕委員會（最高管理層）管理。</p>

<h3>認知演變</h3>
<details><summary>實體假說確立前的早期認知（1936–1987）</summary><p>最初五十年間，M.E.G.CN 一直把盲區當成單純的空間與認知異常層級，認為空間錯置和感官干擾（見${L('space', '空間結構')}、${L('anom', '特殊物品與特殊狀態')}）都是樓層本身的自動機制。直到檔案電子化後舊稱無法登錄，回收設備又開始錄到針對沉默與提問的答覆，研究部才推翻原本的假設，改立隱密實體調查案。</p></details>
<h3>歷史階段</h3>
<div class="htl">
<details open><summary><span class="sum-code">階段一</span><span class="sum-t">最初發現</span><span class="sum-d">（約 1936 年起）</span></summary><p>最早期的探索紀錄已無法完整追溯。樓層在建立編號之前，就已出現在流浪者的口述中。早期倖存者的描述共通處：進入封閉的空房間、沒有出口指示、離開後進入規則各異的空間、經常在不知情下被迫參與測試，部分房間極度致命且無法中止。</p><p>它曾被稱為「考場」「白色迷宮」「審判室」「實驗場」。檔案改為電子紀錄後，樓層名稱受到不明影響，這些稱呼皆無法再登錄，只能以「盲區」作為樓層名。</p></details>
<details><summary><span class="sum-code">階段二</span><span class="sum-t">早期樓層狀態</span><span class="sum-d">（約 1952–1987 年）</span></summary><p>當時規則不穩定：倒數歸零卻無事發生；通過的房間重新出現且結構不同；試煉結束後仍被迫留在原地；出口在參與者死亡後才開啟；空房間裡聽見交談聲。死亡人數不詳，早期資料缺乏統一的紀錄標準；詳細紀錄見${L('f1', '早期危險評估')}。</p></details>
<details><summary><span class="sum-code">階段三</span><span class="sum-t">M.E.G.CN 初期調查</span><span class="sum-d">（約 1988–2019 年）</span></summary><p>首批小隊的目標是探明空間結構、分類危險程度、整理規則、尋找穩定出口，並查明是否有智慧實體。多支隊伍失聯，或離開後無法描述房間。早期證詞反覆出現：「房間好像知道我們在做什麼。」當時被歸為高壓下的主觀感受。</p></details>
<details><summary><span class="sum-code">階段四</span><span class="sum-t">危險程度變化</span><span class="sum-d">（前年度起，延續至今年度 8 月）</span></summary><p>前年度下半起，歷次探索回報中的致死率明顯下滑，多數高危房間的結算與離開條件陸續鬆動（具體規則對照見${LJ('rules', '房間規則', 'rules-history')}）。這些變化分批出現，現有設備紀錄仍無法說明其成因；研究部傾向將其歸因於白日之影自身態度的轉變，相關線索列為機密。</p></details>
<details><summary><span class="sum-code">階段五</span><span class="sum-t">現行狀態</span><span class="sum-d">（今年度 9 月起）</span></summary><p>現行評級調降至 Class 1。極限中止現象在前年度以前僅見零星異常停機，今年度起成為可重現的常態，也是本次降級的主要依據；惟研究部仍維持局部舊區未拆除之警戒。今年度 9 月曾發生樓層根基受損事件，詳細經過列為機密（見${L('inc', '根基事件')}）。</p></details>
</div>
`,
  },
  f1: {
    n: '早期危險評估',
    l: 2,
    h: () => `<h2>早期危險評估</h2>
<p>早期盲區風險彙整。原始難度：Class 5。閱覽權限：高級研究人員。</p>
<div class="card warn"><b>現行評級</b>　Class 1。此為近期探索結果的評級，不構成對早期紀錄的撤銷。</div>
<details open><summary>樓層規則的轉變</summary><p>現行安全性主要仰賴單一實體的自我約束，並不代表樓層機制已永久改寫（階段演變見${L('hist', '樓層歷史')}，成因詳見${L('fc', '契約與人員紀錄')}）。探測紀錄顯示，盲區內至少仍有多組早期致命房間保留原始結構，僅處於未啟動狀態；一旦約束條件失效，樓層隨時可能退回 Class 5。</p></details>
<details open><summary>早期事件紀錄</summary><p><b>未明條件</b>：部分房間不給任何說明，倒數在進入當下即啟動，出口出現與否沒有規律。</p><p><b>單人出口</b>：曾有六人小隊遇見僅容一人通過的出口，其餘牆面無法破壞；倒數歸零後空間開始收縮，事後僅確認一人離層。</p><p><b>密閉減氧</b>：72 小時倒數歸零後室內氧氣驟降，該支小隊全數未歸。現行同類房間（EX-08）已未見此處置。</p><p><b>武力失效</b>：以炸藥及槍械強行破牆皆未能解除異常，受損牆體會迅速復原，或直接轉成另一組封閉結構。</p><p><b>非外傷異常</b>：少數倖存者無明顯外傷，卻回報強烈的靈肉剝離感，常規醫療儀器均查無病因。</p><p><b>難度疊加與失聯</b>：早年部分隊伍在單一房間失利後，後續遭遇的空間風險明顯升高；另有數支小隊音訊全無，僅於他層尋獲隨身遺物。</p></details>
<div class="card warn"><b>研究部判斷</b>　早期紀錄顯示，白日之影未能辨識部分人類傷害的後果。其多半只記錄受試者在壓力下的反應與抉擇，並未將失血、窒息或精神崩潰列入停止條件。現階段仍須預設舊機制隨時可能重啟。</div>`,
  },
  f2: {
    n: '研究訪談',
    l: 2,
    h: () => `<h2>訪談紀錄</h2><div class="meta"><div><i>文件編號</i>TG-INT-01</div><div><i>地點</i>M.E.G.CN 臨時研究站（補問於臨時醫療站）</div><div><i>目的</i>確認歷史狀態與實體關係</div><div><i>訪談日期</i>20██/09/21、20██/09/28（補問；今年度・序 14、15）　共兩次</div><div><i>訪談人員</i>研究部 ██████（兩名）</div><div><i>文件狀態</i>逐字轉寫・部分刪減</div></div>
<div class="stamps"><span class="stamp">機密</span><span class="stamp s2">研究部存檔</span><span class="stamp s3">部分刪減</span><span class="stamp s2">已核對轉寫</span></div>
<details open><summary>第一次進入 <span class="stamp in s2">轉寫完成</span></summary>${dlg('研究員', '你第一次進來的時候，這裡就長這樣嗎？')}${dlg('特工', '沒有。一開始那間房是差不多，讓人覺得像還沒裝潢完；可門一打開，就完全不是那回事了。')}${dlg('特工', '限時、二選一、合作、逃生什麼都有。像走十分鐘回頭還站在原地，那還算客氣的了。')}</details>
<details><summary>致命實驗</summary>${iv(`研:你是否曾在樓層裡遭遇致命性的實驗？\n特:有，不只一次。有些房間會讓人搞不清楚該做什麼，倒數就先開始了。\n研:如果選錯了？\n特:看房間。有的只是受傷，有的就沒那麼幸運了。\n研:你能接受其他人遭受這種結果嗎？\n特:接受？很難吧。誰看得下去。`)}${`<span class="ann">〔停頓兩秒，未延續前段語氣。〕</span>`}${iv(`研:即使會影響你自己的生存機率？\n特:要是每次都先算這些，我大概早就不在這裡了。`)}</details>
<details><summary>關於 Shade</summary>${iv(`研:你與它是什麼關係？\n特:關係？應該算朋友吧。`)}${`<span class="ann">〔輕笑，未正面作答。〕</span>`}${iv(`研:你認為它具有敵意嗎？\n特:很難說，它不太懂人類。知道我們會害怕、會受傷，但不見得明白那代表什麼。\n研:它為什麼進行那些實驗？\n特:大概是它想更了解人類吧。\n研:包括你？\n特:或許尤其是我。\n研:為什麼是你？\n特:……這個，下一題吧。`)}<span class="ann">〔停頓約五秒，未回答，要求換題。〕</span>${dlg('特工', '它像是從來沒人教過它怎麼跟人相處。')}${dlg('研究員', '所以你把它當成還在學習怎麼與人相處的對象？')}${dlg('特工', '它是挺危險的，但很多時候純粹是不懂規矩。')}</details>
<details><summary>研究部側寫：實體的對話特徵 <span class="stamp in s2">側寫</span></summary><p>初次接觸的錄音見通訊紀錄 01。實體的對話特徵見${L('shade', '實體觀測檔案')}「共同特徵」。後續片段中它向特工詢問大量問題：人類為什麼會在恐懼時發笑、為什麼會幫助陌生人、為什麼會對沒有實際用途的事物感興趣、為什麼在明知可能失敗時繼續嘗試、為什麼需要名字。它對恐懼、同情與好奇有自己的理解方式，但與人類的情緒並不相同。</p></details>
<details><summary>實驗與解剖</summary>${iv(`研:它是否曾提出要解剖你？\n特:提過。我當然沒答應。它說：「可是我會讓你活著。」\n研:你如何阻止它？\n特:跟它說不行。以前得講好幾遍，現在它聽得進去了。`)}</details>
<details><summary>能力與物理攻擊</summary>${dlg('特工', '空間那些你們報告裡都寫過了。比較麻煩的是碰靈魂那種，不是刀劃到的痛，比較像整個人被硬生生往外抽了一下，手腳都還在，卻覺得哪裡對不上。')}${dlg('特工', '物理攻擊的話，沒什麼用。我有次為了護住後面的人順手揮過一刀，直接穿過去了，它連閃都沒閃，只停下來問我那東西是做什麼用的。從那之後我就知道不需要白費力氣了。')}${dlg('研究員', '你認為它能被殺死嗎？')}${dlg('特工', '不知道。我也沒打算試。')}${dlg('研究員', '你的鐮刀呢？')}${dlg('特工', '我還想繼續跟它做朋友。')}</details>
<details><summary>樓層為什麼改變</summary>${dlg('研究員', '你認為樓層為什麼變得安全了？')}${dlg('特工', '我跟它談過。談了什麼嘛……暫時保密。總之它還是會看，只是現在大多數人都能平安出去，不用非得見血才算數。')}<span class="ann">〔視線移向桌角，未補充細節。〕</span>${dlg('研究員', '它有持續遵守這個改變嗎？')}${dlg('特工', '我相信它記得。它現在比較會先問了，只是時機常常不太對。至少現在它會讓其他人離開。')}${dlg('研究員', '記得和遵守不是同一件事。')}${dlg('特工', '嗯，我知道。它有時候還是會做很奇怪的事，像是把我弄得半死不活，然後問我還能不能繼續。')}${dlg('特工', '它會不會放我走？大部分時候吧。這裡又不是觀光景點。')}</details>
<details><summary>契約與個人資料 <span class="stamp in">已刪減</span><span class="stamp in s3">機密</span></summary><p>此部分問答涉及契約與個人資料，列為高度機密，不在本檔案收錄，節錄見${L('fc', '契約與人員紀錄')}。</p></details>
<details><summary>如果它再開始實驗</summary>${dlg('研究員', '你會怎麼做？')}${dlg('特工', '我會回去。總得有人跟它說不行嘛。')}${dlg('研究員', '你不認為 M.E.G.CN 可以處理？')}${dlg('特工', '可以啊。不過你們得先找到一個能跟它好好講話的人，這個可能比較難？')}</details>
<div class="card">研究部建議：不得強制檢查、不得要求以武力測試 Shade、不得將該探員視為唯一接觸手段；大規模異常時先通知該探員，而非派武裝小隊。<br><span class="xn">〔核閱附註：上列建議准予照辦；原併送之複檢與暫停外勤簽呈已逕予退回，未載覆核單位。〕</span></div><div class="srow"><span class="stamp s2">已核閱</span><span class="stamp s3">結束訪談</span></div>`,
  },
  appx: {
    n: '研究附錄',
    l: 2,
    h: () => `<h2>研究附錄</h2>
<details id="apx-a"><summary>附錄 A：實驗中止協議補充</summary>比對歷次${L('rules', '實驗中止協議')}案例後發現，觸發時機沒有固定標準，不同人員在失血、心率與解離程度上的落差很大，但停機順序幾乎一樣：總是先切斷機械與倒數聲，隔二至四秒後才開門。研究部推測這不是預先設好的安全機制，而是有觀測者在現場手動介入。另據未公開紀錄，這項反應不只發生在單一房間，大規模結構異常時也曾生效（見根基事件）。</details>
<details id="apx-b"><summary>附錄 B：關於白日之影的定位</summary>研究部早期曾提出三項定位假說，目前已排除前兩項。「樓層管理者」難以解釋它對人類日常物品用途的長期誤判，也無法說明規則為何需要透過長期接觸才逐步調整；「樓層自發意識」則與盲區外偶發的通訊干涉及陰影留痕相衝突。綜合現有證據，目前暫定為「樓層共生型獨立個體」，至於它在層外是否具備獨立本體，仍有待進一步驗證（見實體觀測檔案）。</details>
<div class="card">最終研究備註：除房間裝置與試煉風險外，長期存在於樓層內的白日之影亦須持續監測。M.E.G.CN 建議維持觀察、避免主動干涉。它的能力、限制與代價見${L('shade', '實體觀測檔案')}。</div><div class="card warn">契約關係評估、通訊測試與保存音檔對照等資料列為高度機密，見${L('fc', '契約與人員紀錄')}。</div>`,
  },
};
