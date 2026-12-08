// 精力卡牌：像素图、卡面和数据

const R=(c,n)=>c.repeat(n);
function outline(rows,skip=''){const W=Math.max(16,...rows.map(r=>r.length)),h=rows.length+2,w=W+2;const g=[R('.',w),...rows.map(r=>'.'+r.padEnd(W,'.').slice(0,W)+'.'),R('.',w)].map(r=>[...r]);
 const o=g.map(r=>r.slice());for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(g[y][x]==='.'){for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const c=g[y+dy]?.[x+dx];if(c&&c!=='.'&&!skip.includes(c)){o[y][x]='o';break}}}return o.map(r=>r.join(''))}
function crop(rows){const filled=r=>/[^.]/.test(r);while(rows.length&&!filled(rows[0]))rows=rows.slice(1);while(rows.length&&!filled(rows[rows.length-1]))rows=rows.slice(0,-1);const w=Math.max(...rows.map(r=>r.length));rows=rows.map(r=>r.padEnd(w,'.'));let a=w,b=0;rows.forEach(r=>{const i=r.search(/[^.]/);if(i>=0){a=Math.min(a,i);b=Math.max(b,r.length-[...r].reverse().join('').search(/[^.]/))}});return rows.map(r=>r.slice(a,b))}
function px(rows,pal,size){rows=crop(rows);const h=rows.length,w=rows[0].length;let s=`<svg width="${w*size}" height="${h*size}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" style="display:block">`;
 rows.forEach((r,y)=>[...r].forEach((c,x)=>{if(pal[c])s+=`<rect x="${x}" y="${y}" width="1" height="1" fill="${pal[c]}"/>`}));return s+'</svg>'}
const INK='#3b2a1a';
const sprites={
 head:{rows:outline(['....hhhhhhh.....','...hhhhhhhhh....','...hsssssssh....','...sxxsssxxs....','...sssssssss....','...ssssmmsss....','....sssssss.....','......sss.......','...ccccccccc....','..ccccccccccc...','..ccccccccccc...']),
  pal:{o:INK,h:'#5a3d2b',s:'#f6c9a0',x:INK,m:'#c0392b',c:'#6c7a89'},size:24},
 book:{rows:outline(['.wwwwwwwkwwwwwww','.wttttwwkwttttww','.wwwwwwwkwwwwwww','.wtttttwkwtttttw','.wwwwwwwkwwwwwww','.wttttwwkwttttww','.wwwwwwwkwwwwwww','.wtttwwwkwtttwww','.wwwwwwwkwwwwwww','cccccccccccccccc']),
  pal:{o:INK,w:'#fffaf0',t:'#9aa6b2',k:'#c97a3a',c:'#c0392b'},size:20},
 phone:{rows:outline(['....'+R('p',8),...['yyyyyy','ycyycy','cccccc','ceccec','ccnncc','cccccc','yyyyyy','hyhyyy','hhhyyy','yhyyyy','yyyyyy','yyppyy'].map(r=>'....p'+r+'p'),'....'+R('p',8)]),
  pal:{o:INK,p:'#6b5b73',y:'#fff8e1',c:'#f0a04b',e:INK,n:'#e0457b',h:'#e0457b'},size:20},
 dumbbell:{rows:outline(['..ddd......ddd..','..dld......dld..','..dld......dld..','..dld'+R('b',6)+'dld..','..dld'+R('b',6)+'dld..','..dld......dld..','..dld......dld..','..ddd......ddd..']),
  pal:{o:INK,d:'#4a4f63',l:'#7d849c',b:'#c3cad3'},size:22},
 tree:{rows:outline(['.....gggggg.....','...gggggggggg...','..gglllggggggg..','.gglllggggggggg.','.gglggggggggdgg.','ggggggggggggdggg','gggggggggggddggg','ggggggggggggdggg','.gggggggggggdgg.','.ggggggggggddgg.','..ggggggggggdg..','...gggggggggg...','......bbbb......','......bbbb......','......bbbb......','....eeeeeeee....']),
  pal:{o:INK,g:'#4caf50',l:'#9be27f',d:'#2e7d32',b:'#8b5a2b',e:'#7cc46a'},size:14},
 pot:{rows:outline(['.......kk.......','....LLLLLLLL....','..LLLLLLLLLLLL..','.RRRRRRRRRRRRRR.','..PPPPPPPPPPPP..','hhPPPPPPPPPPPPhh','..PPPPPPPPPPPP..','..PSPPPPPPPPPP..','..PSPPPPPPPPPP..','...PPPPPPPPPP...']),
  pal:{o:INK,k:'#5a3d2b',L:'#e0605b',R:'#b33a36',P:'#d9534f',S:'#f5a3a0',h:'#5a3d2b'},size:22},
 bowls:{rows:outline(['.............y..','............yyy.','.............y..','...wwwwwwwwww...','....wwwwwwww....','.....wwwwww.....','..cccccccccccc..','...cccccccccc...','....cccccccc....','.wwwwwwwwwwwwww.','..wwwwwwwwwwww..','...wwwwwwwwww...','....ffffffff....','y...............','yy..............']),
  pal:{o:INK,w:'#ffffff',c:'#a9d8ee',f:'#7fb8d6',y:'#ffd54a'},size:18},
 bin:{rows:outline(['......hhhh......','...LLLLLLLLLL...','..LLLLLLLLLLLL..',...Array(9).fill('...BBdBBBBdBB...'),'....BBBBBBBB....']),
  pal:{o:INK,h:'#2f6fb5',L:'#2f6fb5',B:'#4a9be8',d:'#2a62a6'},size:20},
 broom:{rows:outline(['.............hh.','............hh..','...........hh...','..........hh....','.........hh.....','........hh......','.......hh.......','......rrr.......','.....yyyyy......','....yyyyyyy.....','...yyyyyyyyy....','..yyyyyyyyyyy...','..ydydydydydy...']),
  pal:{o:INK,h:'#8b5a2b',r:'#c0392b',y:'#e8c25a',d:'#b8913a'},size:20},
};
const ICON={
 body:px(["..XX.",".XX..","XX...","XXXX.","..XX.",".XX..","XX..."],{X:'#e4572e'},4),
 brain:px([".XXXX.","XXXXXX","XXXXXX","XXXXXX",".XXXX.","..XX..",".XXXX."],{X:'#3a86c8'},4),
 mood:px([".XX.XX.","XXXXXXX","XXXXXXX",".XXXXX.","..XXX..","...X..."],{X:'#e0457b'},4),
 lock:px(["..XXX..",".X...X.",".X...X.","XXXXXXX","XXX.XXX","XXX.XXX","XXXXXXX"],{X:'#ffd54a'},4),
 unlock:px(["..XXX..",".X...X.",".X.....",'XXXXXXX',"XXX.XXX","XXX.XXX","XXXXXXX"],{X:'#bfe8a8'},4),
};
const THEMES={
 work:{bg:'#fde3a7',a:'#f5b942',b:'#f8c868',deep:'#d98a1c',txt:'#8a5410'},
 fun:{bg:'#fbd9e6',a:'#f29bbd',b:'#f5b2cc',deep:'#d45a8a',txt:'#93345c'},
 move:{bg:'#d3e6f7',a:'#86b8e6',b:'#a2c9ec',deep:'#3f7fc0',txt:'#245b91'},
 home:{bg:'#ecd9b8',a:'#d2b083',b:'#dcbf95',deep:'#a77c52',txt:'#6b4e33'},
 rest:{bg:'#cfe3a0',a:'#9fc75c',b:'#b2d472',deep:'#5e8f2a',txt:'#3f6a1a'},
};

// ================= 卡牌数据（改数值只改这里） =================
// d: 做完后的变化 体力/脑力/心情；gate: 启动门槛（先扣的心情，0=没有）
// noLate: 晚上 10 点以后不推荐；manualOnly: 不出现在推荐里，只能手动记
// hours: [开始, 结束] 只在这个时间段推荐（可跨午夜）；bedtime: 到点了排第一
const CARD_DATA=[
 {no:'01',t:'work',cat:'工作学习',name:'工作',sub:'与一些烦人的 social',art:'head',gate:0,d:{body:-3,brain:-10,mood:-6},fl:'“今天也活下来了。”',manualOnly:true},
 {no:'02',t:'work',cat:'工作学习',name:'自学',sub:'练技能 · 做项目',art:'book',gate:4,d:{body:-2,brain:-8,mood:5},fl:'“经验值获得中。”'},
 {no:'03',t:'fun',cat:'娱乐',name:'刷手机',sub:'看小猫小狗 · 看游戏 · 听相声',art:'phone',gate:0,d:{body:0,brain:-3,mood:1},fl:'“就看五分钟。”'},
 {no:'04',t:'move',cat:'运动',name:'室内健身',sub:'卷腹 · 哑铃 · 壶铃',art:'dumbbell',gate:2,d:{body:-8,brain:3,mood:2},fl:'“马甲线加载中。”',noLate:true},
 {no:'05',t:'move',cat:'运动',name:'悠闲散步',sub:'脑子放空，慢慢走半小时',art:'tree',gate:4,d:{body:-4,brain:10,mood:2},fl:'“新鲜空气已送达。”',noLate:true},
 {no:'06',t:'home',cat:'家务',name:'做好吃的',sub:'开小灶',art:'pot',gate:3,d:{body:-4,brain:-3,mood:3},fl:'“小心别晕碳。”',meal:true},
 {no:'07',t:'home',cat:'家务',name:'收拾厨房',sub:'洗碗 · 擦台面 · 收垃圾',art:'bowls',gate:3,d:{body:-3,brain:0,mood:1},fl:'“厨房亮晶晶。”'},
 {no:'08',t:'home',cat:'家务',name:'出门倒垃圾',sub:'最难的一步是开门',art:'bin',gate:4,d:{body:0,brain:0,mood:2},fl:'“千万别攒太久。”',noLate:true},
 {no:'09',t:'home',cat:'家务',name:'吸地',sub:'客厅 · 厨房',art:'broom',gate:0,d:{body:-1,brain:0,mood:1},fl:'“顺手的事。”'},
 {no:'10',t:'home',cat:'家务',name:'滚筒启动',sub:'把脏衣服塞进去',art:'washer',gate:4,d:{body:-1,brain:-1,mood:1},fl:'“脏衣服退散。”'},
 {no:'11',t:'home',cat:'家务',name:'晾衣服',sub:'取出来挂上架',art:'hanger',gate:3,d:{body:-1,brain:0,mood:1},fl:'“收获时间。”'},
 {no:'12',t:'home',cat:'家务',name:'熨衣服',sub:'熨平 · 挂回衣柜',art:'iron',gate:3,d:{body:-3,brain:-1,mood:2},fl:'“平平整整，<br>像新的一样。”'},
 {no:'13',t:'rest',cat:'恢复',name:'洗个热水澡',sub:'今天要不要洗个大澡？',art:'shower',gate:0,d:{body:2,brain:2,mood:3},fl:'“喷点儿香水<br>就更好了。”'},
 {no:'14',t:'rest',cat:'恢复',name:'好好吃顿饭',sub:'',art:'pizza',gate:0,d:{body:3,brain:-1,mood:3},fl:'“小心又晕碳。”',hours:[6,21]},
 {no:'15',t:'rest',cat:'恢复',name:'眯一会儿',sub:'20 分钟就好',art:'pillow',gate:0,d:{body:2,brain:3,mood:2},fl:'“充电 20 分钟，<br>续航 2 小时。”'},
 {no:'16',t:'rest',cat:'恢复',name:'饮料时间',sub:'茶 · 咖啡',art:'coffee',gate:0,d:{body:0,brain:2,mood:1},fl:'“咖啡因已注入。”',hours:[6,22]},
 {no:'17',t:'fun',cat:'娱乐',name:'来点小酒',sub:'微醺',art:'wine',gate:0,d:{body:0,brain:-2,mood:3},fl:'“今晚不学了。”',hours:[19,5]},
 {no:'18',t:'rest',cat:'恢复',name:'睡够觉',sub:'七到九小时',art:'zzz',gate:0,d:{body:8,brain:8,mood:5},fl:'“存档完成。”',hours:[23,5],bedtime:true},
 {no:'19',t:'fun',cat:'娱乐',name:'Game Time',sub:'',art:'pad',gate:0,d:{body:-1,brain:-3,mood:4},fl:'“再玩亿会儿。”',hours:[6,22]},
 {no:'20',t:'fun',cat:'娱乐',name:'看书',sub:'一些新的体验',art:'novel',gate:3,d:{body:0,brain:-3,mood:2},fl:'“睡前需执行严格的<br>文学边境管制。”'},
 {no:'21',t:'work',cat:'工作学习',name:'Outlaws',sub:'梦想完成时',art:'sword',gate:3,d:{body:-1,brain:-5,mood:5},fl:'“今天也给沈砚<br>铺了一段路。”'},
 {no:'22',t:'home',cat:'家务',name:'去采购',sub:'逛逛超市',art:'bag',gate:4,d:{body:-3,brain:1,mood:2},fl:'“顺手买了点儿零食。”',noLate:true},
];
Object.assign(sprites,{
 bag:{rows:['......oooooo......','.....ohhhhhho.....','....ohhoooohho....','....ohoeeeeoho....','...oohoeeeeohoo...','..oooooooooooooo..','..opllppppppppdo..','..oplpppppppppdo..','..opppyyppyyppdo..','..oppyyyyyyyypdo..','..oppyyyyyyyypdo..','..opppyyyyyyppdo..','..oppppyyyypppdo..','..opppppyyppppdo..','..opppppppppppdo..','..opppppppppppdo..','..oddddddddddddo..','..oooooooooooooo..'],
  pal:{o:INK,h:'#8b5a2b',p:'#e9b872',l:'#f6dcae',d:'#c4904a',y:'#e0457b'},size:16},
 sword:{rows:outline(['..............bb','.............bwd','............bwd.','...........bwd..','..........bwd...','.........bwd....','........bwd.....','..gg...bwd......','..ggg.bwd.......','...ggggd........','....gggg........','....hhggg.......','...hh..ggg......','..hh....gg......','.pp.............','.pp.............']),
  pal:{o:INK,b:'#9aa7b8',w:'#eef3f8',d:'#5d6b80',g:'#e0a63a',h:'#6b3a22',p:'#c9862a'},size:13},
 novel:{rows:outline(['..cccccccccc....','..cCCCCCCCCcp...','..cCyyyyyyCcp...','..cCyyyyyyCcp...','..cCCCCCCCCcp...','..cCCCCCCCCcp...','..cCCCCCCCCcp...','..cCCCCCCCCcp...','..cCCCCCCCCcp...','..cCCCCCCCCcp...','..ccccccccccp...','................','.....r..........']),
  pal:{o:INK,c:'#2f6fb5',C:'#4a90c2',y:'#ffd54a',p:'#fff3d6',r:'#c0392b'},size:17},
 pillow:{rows:outline(['.ww..........ww.','wwwwwwwwwwwwwwww','whhwwwwwwwwwwwww','.whwwwwwwwwwwww.','.wwwwwwwwwwwwww.','..wwwwwccwwwww..','..wwwwccccwwww..','.wwwwwwwwwwwwww.','.wwwwwwwwwwwwww.','wwwwwwwwwwwwwwww','ssssssssssssssss','.ss..........ss.']),
  pal:{o:INK,w:'#fffaf0',h:'#ffffff',c:'#d8d2e6',s:'#cfc6e0'},size:22},
 pad:{rows:outline(['..gggggggggggg..','.gggggggggggggg.','gggdggggggggyggg','ggdddggggggrgbgg','gggdggggggggpggg','gggggggggggggggg','ggggg......ggggg','.ggg........ggg.']),
  pal:{o:INK,g:'#6b5b73',d:INK,y:'#ffd54a',r:'#e0457b',b:'#5f9fe0',p:'#7cc46a'},size:22},
 washer:{rows:outline(['.wwwwwwwwwwwwww.','.w'+'ppppp'+'kk'+'ppppp'+'w.','.wwwwwwwwwwwwww.','.wwwwrrrrrrwwww.','.wwwrbbbbbbrwww.','.wwrbbllbbbbrww.','.wwrblbbbbbbrww.','.wwrbbbbbbbbrww.','.wwrbbbbbbbbrww.','.wwwrbbbbbbrwww.','.wwwwrrrrrrwwww.','.wwwwwwwwwwwwww.','.ff..........ff.']),
  pal:{o:INK,w:'#f4f4f0',p:'#c9ccd2',k:'#e0457b',r:'#7d849c',b:'#6fb6e6',l:'#d8f0ff',f:INK},size:20},
 hanger:{rows:outline(['.......hh.......','.........h......','........h.......','.......hh.......','......hhhh......','....sss..sss....','..ssssssssssss..','.ssssssssssssss.','ssssssssssssssss','sss.ssssssss.sss','....ssssssss....','....ssssssss....','....ssssssss....','....ssssssss....']),
  pal:{o:INK,h:'#8a8f99',s:'#5f9fe0'},size:18},
 iron:{rows:outline(['...hhhhhhhhhh...','...hh......hh...','...hh......hh...','...hh......hh...','..bbbbbbbbbbbb..','.bbbbbbbbbbbbb..','.bbwbbbbbbbbbb..','bbbbbbbbbbbbbb..','pppppppppppppp..']),
  pal:{o:INK,h:'#5a3d2b',b:'#e0605b',w:'#f5a3a0',p:'#c3cad3'},size:22},
 shower:{rows:outline(['pppppppppp......','.........p......','.........p......','......hhhhhhh...','.....hhhhhhhhh..','.....hdhdhdhdh..','................','......w.w.w.w...','.....w.w.w.w....','......w.w.w.w...','.....w.w.w.w....'],'w'),
  pal:{o:INK,p:'#8a8f99',h:'#b8bcc4',d:INK,w:'#4a90c2'},size:22},
 pizza:{rows:outline(['..cccccccccccc..','.cccccccccccccc.','.kkkkkkkkkkkkkk.','..yyyyyyyyyyyY..','..yrryyyyyrryY..','...rryyyyyrrY...','...yyyyyyyyyY...','....yyyrryyY....','....yyyrryyY....','.....yyyyyY.....','.....yyyyyY.....','......yyyY......','......yyyY......','.......yY.......']),
  pal:{o:INK,c:'#e8b45f',k:'#b5762e',y:'#ffd54a',Y:'#f0b830',r:'#c0392b'},size:20},
 moon2:{rows:outline((()=>{const N=28,R=[];for(let y=0;y<N;y++){let s='';for(let x=0;x<N;x++){const d1=Math.hypot(x+.5-14,y+.5-14),d2=Math.hypot(x+.5-18.9,y+.5-9.1);s+=d1<=13.3&&d2>9.45?(d2<11.6?'Y':'y'):'.'}R.push(s)}return R})()),
  pal:{o:INK,y:'#ffe066',Y:'#f0b830'},size:11},
 coffee:{rows:outline(['.....s...s......','......s...s.....','.....s...s......','................','..wwwwwwwwww....','..wccccccccw....','..wwwwwwwwwwhh..','..wwwwwwwwww..h.','..wwwwwwwwww..h.','...wwwwwwww.hh..','....wwwwww......','.pppppppppppp...'],'s'),
  pal:{o:INK,w:'#ffffff',c:'#6b4423',h:'#ffffff',s:'#ffffff',p:'#e2e2e2'},size:20},
 wine:{rows:outline(['...gggggggggg...','...gaaaaaaaag...','...grrrrrrrrg...','...grrrrrrrrg...','....grrrrrrg....','.....grrrrg.....','......gggg......','.......gg.......','.......gg.......','.......gg.......','.....gggggg.....']),
  pal:{o:INK,g:'#d8e6ee',r:'#8e1b3a',a:'#eef7fb'},size:20},
 zzz:{rows:outline(['hh..............','hh..............','hhppp...........','hhpppbbbbbbbbbbf','hhbbbbbBbbbbBbbf','hhmmmmmmmmmmmmmf','hhwwwwwwwwwwwwwf','hh............ff','hh............ff']),
  pal:{o:INK,h:'#8b5a2b',f:'#8b5a2b',p:'#ffffff',b:'#e0605b',B:'#f5a3a0',m:'#fff3d6',w:'#a77c52'},size:22},
});
const statOf=v=>[v>0?'+'+v:String(v),Math.abs(v),0,v<0?'m':v>0?'p':'z'];
const CARDS=CARD_DATA.map(c=>({...c,s:[statOf(c.d.body),statOf(c.d.brain),statOf(c.d.mood)]}));
const COL={m:'#c0392b',p:'#2e8b57'};
const MAX=8;
function blocks([v,n,h,k]){if(k==='z')return '<span style="opacity:.5">—</span>';if(k==='q')return '<span class="b" style="border-style:dashed;opacity:.5"></span>';
 const c=COL[k];let s='',shown=0;for(let i=0;i<n&&shown<MAX;i++,shown++)s+=`<span class="b" style="background:${c}"></span>`;
 for(let i=0;i<h&&shown<MAX;i++,shown++)s+=`<span class="b" style="background:repeating-linear-gradient(45deg,${c} 0 3px,transparent 3px 6px)"></span>`;
 if(n+h>MAX)s+=`<span class="more" style="color:${c}">▸</span>`;return s}
const valCol=k=>k==='m'?COL.m:k==='p'?COL.p:'#8a7a6a';
const renderCard=c=>{const T=THEMES[c.t],S=sprites[c.art]||{};
 const gate=c.gate?`<div class="lock" style="color:#ffd54a">${ICON.lock}<span>启动门槛 · 心情 -${c.gate}</span></div>`:'';
 const rows=[['body','体力'],['brain','脑力'],['mood','心情']].map(([ic,l],i)=>`<div class="row"><span class="ic">${ICON[ic]}</span><span class="lbl">${l}</span><span class="blocks">${blocks(c.s[i])}</span><span class="val" style="color:${valCol(c.s[i][3])}">${c.s[i][0]}</span></div>`).join('');
 return `<div class="card fc"><div class="inner" style="background:${T.deep}"></div><div class="face" style="background:${T.bg}">
 <div class="top"><span class="tag">${c.cat}</span><span class="no" style="color:${T.txt}">No.${c.no}</span></div>
 <h1${/^[\x20-\x7e]+$/.test(c.name)?' style="text-shadow:4px 0 0 currentColor"':''}>${c.name}</h1><div class="sub" style="color:${T.txt}">${c.sub||'&nbsp;'}</div>
 <div class="art" style="background:repeating-conic-gradient(${T.a} 0 25%, ${T.b} 0 50%) 0 0/24px 24px;position:relative">${c.img?`<img src="${c.img}" alt="" style="height:86%;image-rendering:pixelated;display:block">`:px(S.rows,S.pal,S.size)}</div>
 ${gate}<div class="stats">${rows}</div><div class="flavor" style="color:${T.txt}">${c.fl}</div></div></div>`};
