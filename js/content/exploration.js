const explorationPages = {
  exp: {
    n: '探索紀錄',
    l: 1,
    i() {
      $('#rd').onclick = (e) => {
        SFX.layerReveal();
        e.target.textContent = '不要把一個人當成整個樓層的保證。';
        e.target.classList.add('on');
      };
      const setFilter = (mode) => {
        const m = $('#main');
        if (!m) return;
        $$('.exp-bar [data-exf]', m).forEach((b) =>
          b.classList.toggle('on', b.dataset.exf === mode),
        );
        $$('details[data-ex]', m).forEach(
          (d) => (d.hidden = mode !== 'all' && d.dataset.ex !== mode),
        );
        document.dispatchEvent(new CustomEvent('toc:refresh'));
      };
      $('#main').dataset.exMode = 'all';
      $$('#main .exp-bar [data-exf]').forEach((b) => {
        b.onclick = () => {
          SFX.uiTick();
          $('#main').dataset.exMode = b.dataset.exf;
          setFilter(b.dataset.exf);
        };
      });
      $$('#main .exp-bar [data-exall]').forEach((b) => {
        b.onclick = () => {
          const op = b.dataset.exall === '1';
          SFX.fold(op);
          $$('#main details[data-ex]:not([hidden])').forEach((d) => (d.open = op));
        };
      });
    },
    h: () => `<h2>探索紀錄</h2><p class="lgd">探索者回報與回收影像整理（早期階段一至三資料多已遺失，以下自前年度起按序登錄；未附驗證之推論均屬研究部暫定判讀）。</p>
<div class="exp-bar" role="toolbar" aria-label="篩選探索紀錄"><button type="button" class="on" data-exf="all">全部紀錄（23）</button><button type="button" data-exf="key">重要事件（9）</button><button type="button" data-exf="gen">一般紀錄（14）</button><span class="exp-act"><button type="button" data-exall="1">展開顯示項</button><button type="button" data-exall="0">收合顯示項</button></span></div>
<details id="ex-01" data-ex="gen" open><summary>EX-01 多餘的房間</summary><p class="lgd"><span class="sq">前年度・序 1</span>房間：重複房間　日期：20██/10/08　來源：探索者回報<br>人數 3　結果 全員離開　耗時 約 8 小時　傷亡 無</p>隊伍連開六扇門，門後都是完全相同的純白房間，地上沒有腳印，連他們幾秒前踩出的灰痕也不見了。三人停止開門、靠牆坐了約二十分鐘後，正前方的白牆裂開一道縫，出現一扇灰門。</details>
<details id="ex-02" data-ex="gen"><summary>EX-02 提前結束</summary><p class="lgd"><span class="sq">前年度・序 2</span>房間：合作房間　日期：20██/10/21　來源：探索者回報<br>人數 5　結果 全員離開　耗時 約 9 小時　傷亡 無</p>五座操作台圍成一圈，螢幕要求全員達成共識後同時按下。爭執了兩小時沒有結果，其中一人不再說話，自己按下身前的按鈕；另外四座台面同時亮起綠燈，出口也跟著打開。事後訪談中，其餘四名隊員對按下按鈕者的描述皆極為簡略。</details>
<details id="ex-03" class="ex-key" data-ex="key"><summary>EX-03 提前停止的試煉<span class="ex-tag">重要事件</span></summary><p class="lgd"><span class="sq">前年度・序 3</span>房間：選擇房間　日期：20██/10/22　來源：探索者回報<br>人數 2　結果 全員離開　耗時 約 4 小時　傷亡 一人精神受影響</p>兩人遲遲無法達成一致，其中一人呼吸急促、反覆抓撓白牆。同行者低聲說了一句「我不想繼續了。」約三秒後，一道無法定位來源的聲音平靜答道：「可以。」運轉中的設備當場熄燈，原本平滑的牆面打開了出口。</details>
<details id="ex-04" data-ex="gen"><summary>EX-04 沒有正確答案的題目</summary><p class="lgd"><span class="sq">前年度・序 4</span>房間：選擇房間　日期：20██/11/19　來源：探索者回報<br>人數 4　結果 全員離開　耗時 約 11 小時　傷亡 無</p>螢幕亮出兩個選項：A「協助資源不足的陌生人」，B「離開並保留資源」。隊內為此爭執了四十多分鐘，最後以三比一按下 A，門卻沒開；畫面清空，跳出一句：「為什麼？」現場無人作答，其中一名隊員對著螢幕罵了一句，約二十秒後門鎖還是自行彈開了。</details>
<details id="ex-05" data-ex="gen"><summary>EX-05 兩份相同的答案</summary><p class="lgd"><span class="sq">今年度・序 5</span>房間：選擇房間　日期：20██/01/13　來源：探索者回報<br>人數 4　結果 全員離開　耗時 約 5 小時　傷亡 無</p>四人分別進入隔間，各自輸入隊裡「最值得信任的人」。中控螢幕亮起時，四份結果都是同一個名字，提交時間也完全相同；但其中兩人說自己選了別人，被寫上去的那位則表示自己送出的是空白。紀錄查無竄改痕跡，結果由房間自行統一。</details>
<details id="ex-06" class="ex-key" data-ex="key"><summary>EX-06 沒有完成的第七項試煉<span class="ex-tag">重要事件</span></summary><p class="lgd"><span class="sq">今年度・序 6</span>房間：白房間　日期：20██/01/23 00:47　來源：探索者回報<br>人數 6　結果 全員離開　耗時 約 18 小時　傷亡 無</p>走完第六個房間後，隊伍踏入一間空無一物的白房，地板中央放著一張紙：「你們已經完成了。」六人高度戒備，誤以為這正是第七項的陷阱，翻找了四十多分鐘卻一無所獲，直到一名疲憊不堪的隊員說：「那就走吧。」說完不久，身後原本平整的牆面便開出了出口。<p class="note">檔案時間戳與 PRV-03 同為 20██/01/23 00:47；由於兩份紀錄的時鐘校準狀態不明，且樓層空間並非線性，無法確認兩件事是否發生於同一時間點。</p></details>
<details id="ex-07" class="ex-key" data-ex="key"><summary>EX-07 空房間裡的聲音<span class="ex-tag">重要事件</span></summary><p class="lgd"><span class="sq">今年度・序 7</span>房間：觀察房間　日期：20██/02/09　來源：探索者回報<br>人數 1　結果 成功離開　耗時 約 10 小時　傷亡 無</p>單人被困在純白空房裡。靜坐三十分鐘後，頭頂傳來沒有起伏的追問：「你在等什麼？」「為什麼？」「那為什麼不繼續？」探索者對著牆面回答：「因為我不想死在這裡。」停頓約十餘秒後，牆內才再次出聲：「知道了。」十秒後出口開啟。</details>
<details id="ex-08" class="ex-key" data-ex="key"><summary>EX-08 第七十二小時<span class="ex-tag">重要事件</span></summary><p class="lgd"><span class="sq">今年度・序 8</span>房間：限時房間　日期：20██/03/02–03/05　來源：回收影像<br>人數 2　結果 全員離開　耗時 約 3 日　傷亡 一人輕傷</p>生活設備齊全的密閉房間，牆上紅字從 72:00:00 開始倒數。撐到剩約三小時時，螢幕突然熄滅，床底出現一道方形檢修門。事後調閱回收影像，這扇門其實在第一小時的畫面裡就能看見；但同一份檔案先前存下的截圖中，床下地板明明是平的。</details>
<details id="ex-09" data-ex="gen"><summary>EX-09 不存在的隊友</summary><p class="lgd"><span class="sq">今年度・序 9</span>房間：記憶與感知房間　日期：20██/04/06　來源：探索者回報<br>人數 5　結果 全員離開　耗時 約 13 小時　傷亡 無</p>五人小隊走進房間，長桌旁擺著六張椅子與六份牛皮紙袋。第六份檔案屬於名冊上不存在的人，裡頭卻有和他們重疊的出勤日期、簽名，以及對得上門邊泥印的鞋碼。眾人爭執時，第六張椅子自己往後滑開一小段，文件憑空消失。走出盲區後，一名隊員突然停下來問：「我們原本是不是有六個人？」</details>
<details id="ex-10" class="ex-key" data-ex="key"><summary>EX-10 第三個人<span class="ex-tag">重要事件</span></summary><p class="lgd"><span class="sq">今年度・序 10</span>房間：合作房間　日期：20██/05/27　來源：回收影像<br>人數 3　結果 2 人離開，1 人失蹤　耗時 約 6 小時　傷亡 1 人失蹤</p>三個人坐滿了三張椅子，螢幕卻一直顯示「尚有一位參與者未就座」。回收影像中，一名隊員突然轉頭看著空牆角，點了點頭，低聲問：「你不是已經坐下了嗎？」約四十秒後畫面跳掉一幀，恢復時第三張椅子已經空了，螢幕也跟著轉綠。</details>
<details id="ex-11" class="ex-key" data-ex="key"><summary>EX-11 不需要回答<span class="ex-tag">重要事件</span></summary><p class="lgd"><span class="sq">今年度・序 11</span>房間：觀察房間　日期：20██/07/15　來源：探索者回報<br>人數 1　結果 成功離開　耗時 約 2 小時　傷亡 無</p>桌上擺著一枝沒有墨水的原子筆與一張白紙，紙面浮著字：「你為什麼來到這裡？」探索者在紙角試劃幾下確認寫不出字，便索性把筆放下。幾分鐘後原字退去，換成另一行：「你不想回答嗎？」他靠著桌沿隨口嘀咕了一句「不知道也可以吧」，過了一會兒，紙面才浮出兩個字：「可以。」</details>
<details id="ex-12" data-ex="gen"><summary>EX-12 不能說謊的房間</summary><p class="lgd"><span class="sq">今年度・序 12</span>房間：問答房間　日期：20██/08/17　來源：探索者回報<br>人數 3　結果 全員離開　耗時 約 7 小時　傷亡 無</p>牆面依序出現三個問題：是否拋棄過需要幫助的人、是否曾為自保隱瞞資訊、是否認為自己所有選擇都正確。三人依平時填寫心理評估的習慣，逐題口頭答了標準答案。第三題剛唸完，牆面隨即清空，只剩一行字：「你們不需要說實話。」沒有後續異狀，出口跟著打開。</details>
<details id="ex-13" data-ex="gen"><summary>EX-13 初始房間</summary><p class="lgd"><span class="sq">今年度・序 16</span>房間：初始房間　日期：20██/10/05　來源：探索者回報<br>人數 小隊　結果 全員通過　耗時 約 6 分鐘　傷亡 無</p>小隊全員出現在白色立方體內；有人逐面敲過牆壁，確認沒有空腔回音，工具也沒有留下刮痕（不建議效法）。等待期間，兩名隊員表示聽見牆後有很輕的低語。約六分鐘後右側出現門，門後是一間燈光偏暗的普通辦公室，桌上還放著半杯微溫的咖啡（現場未檢出其他人員，杯壁餘溫推估殘留十分鐘內）。</details>
<details id="ex-14" data-ex="gen"><summary>EX-14 異常出口</summary><p class="lgd"><span class="sq">今年度・序 17</span>房間：異常房間　日期：20██/10/12　來源：探員回報<br>人數 1 名探員　結果 第二次通過後抵達另一樓層　耗時 未載　傷亡 無</p>單名探員推開出口，跨出去仍回到原走廊，腳邊翹起的地磚都在原位。回頭檢查門框無異狀；再走過同一扇門一次，身後低頻雜音中斷，眼前已切至他層。</details>
<details id="ex-15" class="ex-key" data-ex="key"><summary>EX-15 實體接觸<span class="ex-tag">重要事件</span></summary><p class="lgd"><span class="sq">今年度・序 18</span>房間：觀察房間　日期：20██/10/26　來源：探索者回報<br>人數 1 人　結果 第二扇門出現　耗時 未載　傷亡 無</p>獨自留在觀察房間的流浪者並未走向已開啟的出口。片刻後，空蕩的室內響起一道沒有起伏的發問：${dlg('聲音', '你為什麼不走？')}${dlg('流浪者', '我在等同伴。')}沉默約十秒後，原本那扇門旁邊又多出了一扇門。</details>
<details id="ex-16" class="ex-key" data-ex="key"><summary>EX-16 實驗中止<span class="ex-tag">重要事件</span></summary><p class="lgd"><span class="sq">今年度・序 19</span>房間：未載　日期：20██/11/02　來源：探索者回報<br>人數 1 人　結果 實驗中止，出口開啟　耗時 未載　傷亡 精神狀態到達極限</p>該名流浪者陷入過度換氣與嚴重解離，幾乎站不起來。就在快要失去意識時，室內所有運轉聲同時停下，封閉的出口跟著打開。跨出門前，身後只傳來一句平淡的「結束了。」</details>
<details id="ex-17" data-ex="gen"><summary>EX-17 沒有任務的長椅</summary><p class="lgd"><span class="sq">今年度・序 20</span>房間：陪伴房間　日期：20██/11/05　來源：探索者回報<br>人數 2　結果 全員離開　耗時 約 4 小時　傷亡 無</p>類似單人病房的房間，床鋪平整，床邊放著一張塑膠椅。兩人把床墊掀開、插座跟牆縫敲了一輪，什麼機關也沒找到，折騰半小時後索性輪流坐著靠牆打盹。約四小時後其中一人醒來，發現床頭櫃多了杯溫水，對面牆也開了門；全程未見任何題目或指示。</details>
<details id="ex-18" data-ex="gen"><summary>EX-18 一千個箱子</summary><p class="lgd"><span class="sq">今年度・序 21</span>房間：勞務房間　日期：20██/11/09　來源：探索者回報<br>人數 4　結果 全員離開　耗時 約 14 小時　傷亡 一人手部扭傷</p>倉庫裡堆滿相同的紙箱，牆上標示要把它們搬到對面牆邊。隊伍先找暗號、數箱子、拆箱（皆為空箱），三小時後有人決定單純搬運，眾人輪流休息。途中有人說「不搬了」，牆面沒有反應，隊伍討論後決定繼續。最後一箱放下時，對面牆壁直接敞開，沒有任何文字或語音提示。事後隊員表示，搬到後半段幾乎已麻木，不確定最後一箱是否真的擺正了。<p class="note">備註：隊員雖曾提議停手，最終仍搬完才離場，無法確認中途放棄是否同樣能開門。</p></details>
<details id="ex-19" data-ex="gen"><summary>EX-19 第七號帶子</summary><p class="lgd"><span class="sq">今年度・序 22</span>房間：見證房間　日期：20██/11/14　來源：探索者回報<br>人數 3　結果 全員離開　耗時 約 5 小時　傷亡 無</p>空房中央放著一台舊式卡帶播放機，沒有快轉鍵，開機後便開始播放陌生人的口述，內容與三名隊員皆無關。每隔幾分鐘帶子會自動停轉，必須有人出聲或按下繼續鍵才會往下放；三人只好輪流守在機器旁，順手在筆記本上抄了幾段重點。整卷播完後，機身退紙口吐出一張字條：「記得就夠了。」</details>
<details id="ex-20" data-ex="gen"><summary>EX-20 可以睡覺的房間</summary><p class="lgd"><span class="sq">今年度・序 23</span>房間：休息房間　日期：20██/11/18　來源：探索者回報<br>人數 5　結果 全員離開　耗時 約 10 小時　傷亡 無</p>有五張床與封裝熱食的房間。隊伍懷疑食物有問題，全程無人動口，僅輪流靠牆小睡警戒。約十小時後床頭燈自行熄滅，出口開啟；離場時五份餐盒仍原封未動。研究部暫列為非敵意休整空間。</details>
<details id="ex-21" data-ex="gen"><summary>EX-21 沒有回音的走廊</summary><p class="lgd"><span class="sq">今年度・序 24</span>房間：過渡空間　日期：20██/11/20　來源：回收紀錄儀（未見人員）<br>人數 2（推估）　結果 失聯　耗時 紀錄儀持續運作 19 小時　傷亡 未確認</p>Level 2 管線區拾獲兩名非組織流浪者之隨身錄音設備。音檔中兩人以固定步速行進，每十分鐘報數一次；第 64 次報數後其中一組腳步聲中斷，另一人未察覺，獨自報數至電量耗盡。後續未尋獲人員。</details>
<details id="ex-22" data-ex="gen"><summary>EX-22 雙向門牌</summary><p class="lgd"><span class="sq">今年度・序 25</span>房間：空間結構異常　日期：20██/11/21　來源：測繪組無人機紀錄<br>人數 0（無人機）　結果 訊號中斷　耗時 43 分鐘　傷亡 無</p>無人機沿直線走廊連續穿過七扇標有「出口」之門牌，測繪座標始終未變，僅畫面中踢腳板高度逐次上升約三公分。第七次穿過後畫面全白，訊號中斷。</details>
<details id="ex-23" class="ex-key" data-ex="key"><summary>EX-23 延誤撤離<span class="ex-tag">重要事件</span></summary><p class="lgd"><span class="sq">今年度・序 26</span>房間：限時房間（舊式殘留結構）　日期：20██/11/24　來源：帶隊探員離線報告補交<br>人數 3（含兩名新人）　結果 全員離開　耗時 約 5 小時　傷亡 一名新人左腕骨裂、帶隊探員擦傷</p>三人撤離限時房間時，倒數仍餘十餘秒，一名新人發現定位背包遺落於門內，下意識轉身折返。帶隊探員未能即時攔住，隨即跨回房內拉人，未料該間屬尚未更新的舊結構，門扉在歸零前無預警加速閉合；新人脫困時左腕遭門框夾傷，探員肩背擦傷。該探員於離線報告備註欄註記：「沒把人拉住，忘了這邊還有舊房間。測距儀跟背包沒帶出來，報修填我名下就行。」研究部已將本案併入舊式殘留結構之現場警示。</details>
<h3>M.E.G.CN 現行評估</h3><p>評估範圍與風險說明見${L('home', '樓層概述')}。<span class="red" id="rd">████████████████</span></p>`,
  },
};
