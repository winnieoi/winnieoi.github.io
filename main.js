const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const git='https://winnieoi.github.io/', icon='<svg><use href="#pad"/></svg>';
const projects=[
['planet','口袋星球：漫游','双人手柄休闲探索游戏','planet.jpg','《口袋星球：漫游》是一款双人手柄休闲探索游戏。两位玩家各持一只手柄，在霓虹星球上交换坐标、标记发现，一起寻找散落在岛屿间的七处奇迹。本站提供单人漫游版，使用 WASD 移动、空格跳跃、E 互动，触屏可用虚拟摇杆。','planet/index.html',git+'pocket-planet-roam/'],
['winter','雪夜来信 · The Winter Spellbook','3D 立体书 · 交互叙事','winter.jpg','翻开立体书，沿着雪地里的灯光，找出城门、夜行巴士和城堡藏着的三枚印记。拖动环绕书页，滚轮拉近场景，或切换到自由漫游，走进故事里。',null,'https://winter-spellbook-explorer-7f31.workspace-dd-9292.chatgpt.site/'],
['robot','迷你 AI 纸盒机器人','实体装置 · ESP32','robot.svg','我用纸盒制作外壳，把 ESP32、语音对话和触摸反馈装进这个小机器人。轻轻触碰纸盒，它就会回应，试着让日常材料也能传递陪伴感。'],
['gravity','GravitySphere · 重力星球','Swift Playgrounds · 体感解谜','gravity.jpg','在上海 Swift Coding Club 夏令营，我用 Swift Playgrounds 开发了这款体感解谜游戏，获得夏令营二等奖。横握设备，先校准水平，再轻轻倾斜，让小球沿着月面或火星上的迷宫滚动。越接近出口，越要留意惯性。游戏使用设备的重力传感器读取倾斜方向。'],
['hair','HairLab','原生 iOS App · AI 发型与发色','hairlab1.jpg','HairLab 是一款已实现的原生 iOS 应用。它从抖音 AI 黑客松的 24 小时染发顾问原型起步，逐步加入发质检测、发型与发色试换、社区分享。用户可以用自己的照片对比不同造型，再从社区里寻找灵感。作为发起人，我负责产品策划、界面设计和视觉包装。',null,git+'hairlab/'],
['order','麦门星球 · 像素点单','像素视觉 · Web 应用','order.jpg','为麦当劳程序员大赛独立开发的像素餐厅。告诉店员你的预算和口味，搭配一餐，看看像素厨房如何出餐。站内演示使用本地菜单和推荐规则，订单不会实际提交。','order/index.html',git+'MM-pixel-order/'],
['cloud','从云集到观云','Web 原型 → iOS 应用','cloud.webp','在 LEV0 智极松的 24 小时里，我做出了《云集》的 Web 原型。最初的想法是把日落前看到的云按形态收集起来，做成一本个人天空图鉴。活动结束后，《云集》经过持续迭代，逐渐发展为 iOS 应用《观云 CloudObserver》。',null,'http://47.120.6.5/云集/观云.html'],
['relic','数字文物','粒子艺术 · TouchDesigner','wenwu-illustration.jpg','怎样让观众重新注意一件文物的轮廓？我将文物模型拆成粒子，在 TouchDesigner 中编排消散与重组的过程。播放短片，观察形体如何从点阵中逐渐浮现。'],
['city','CitywalkAR','空间叙事 · XR','citywalk-ar.jpg','沿着 AI 规划的路线步行，到达地点时解锁 AR 故事卡和任务。把城市中的一个个坐标串成可以亲身经历的故事。我在 Way to AGI Builder 孵化营推进了空间导航的视觉设计与原型。'],
['deep','深海共生体','教室空间材料二次设计','deep.webp','《深海共生体》以深海科教空间站为灵感，对教室的顶面、地面和四面墙进行材料二次设计。顶面用多层镜面营造深度，主视觉墙两侧用 3D 打印透光格栅模拟水下光影。点击「查看细节」可浏览各个面的材料组合、工艺和选材依据。','deep.html',git+'deep-sea-classroom/'],
['music','Musical Map','音乐情感 · 数据可视化','music.png','将听歌偏好画成情感地形图，比较不同群体的音乐特征、收听时段与情绪分布。看板中的示例数据用于展示交互与可视化设计。','music.html'],
['storm','极端天气','手势交互 · MediaPipe 与 p5.js','','原作用摄像头识别手指捏合，以手势触发数字生态中的粒子风暴。游乐场为网页改编版，按住画面聚集粒子，松开让它们散开，不需要摄像头。','lab'],
['tree','圣诞树','生成艺术 · 3D 粒子','','用算法排列发光粒子，让它们组成一棵可以互动的树。左右拖动旋转视角，上下拖动拉近或推远。','tree.html',git+'-01/'],
['jade','玉性日历','东方美学 · 交互设计','','把温润的玉石和木质材料放入可交互的日历，让日期成为一件可以从不同角度端详的物件。',null,git+'Jade-Calendar/'],
['spare','余力 SparePower','公益设计 · 前端开发','','在 AdventureX 长沙站参与核心开发，负责公益积分网站的前端界面和视觉实现。用回收站的概念，让闲置 Token 重新流通。',null,'https://sparepower-landing.vercel.app/'],
].map(([id,title,tag,img,desc,play,url])=>({id,title,tag,img,desc,play,url}));
const find=id=>projects.find(p=>p.id===id), games=projects.filter(p=>p.play && p.id!=='deep');
const planetAward='入选 Tripothon S1 全球 Top 100';
function projectAction(p){
 if(!p.play)return '';
 const label=p.id==='deep'?'查看细节':icon+'立即试玩';
 return `<button class="primary" data-play="${p.id}">${label}</button>`;
}
const juryFeedback=`<section class="jury"><h4>Tripothon S1 · 各国评委反馈</h4>
<p>评委们喜欢两个人交换坐标、分享发现的体验，也建议加入更多需要双方配合的机关，让收集到的物品改变场景。</p>
<a href="assets/tripothon-feedback.jpg" target="_blank" rel="noopener"><img src="assets/tripothon-feedback.jpg" alt="Tripothon S1 评审团给口袋星球团队的日文、中文和英文反馈原图"><span>查看评审原图 ↗</span></a></section>`;

const filters=['全部','可试玩','交互艺术','产品设计','空间叙事'];
const groups=[null,null,['winter','storm','tree','relic','robot','gravity'],['hair','cloud','jade','spare','music','order'],['city','deep','planet','winter']];
function render(i){
 const list=projects.filter(p=>!i||(i===1?games.includes(p):groups[i].includes(p.id)));
 $$('.filter button').forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
 $('.gallery').innerHTML=list.filter(p=>p.img).map(p=>`<button class="card" data-id="${p.id}"><span class="cover"><img loading="lazy" src="assets/${p.img}" alt="">${p.id==='planet'?'<span class="badge">'+planetAward+'</span>':p.id==='winter'?'<span class="badge">在线体验 ↗</span>':p.id==='deep'?'<span class="badge">查看细节</span>':p.play?'<span class="badge">'+icon+'站内试玩</span>':p.id==='relic'?'<span class="badge">观看短片</span>':''}</span><span class="meta"><span class="name">${p.title}</span><small>${p.tag}</small></span></button>`).join('');
 $('#archive').innerHTML=list.filter(p=>!p.img).map(p=>`<button class="row" data-id="${p.id}"><span class="name">${p.title}</span><small>${p.tag}</small><span>${p.play?icon+'试玩':'查看详情'}</span></button>`).join('');
}
filters.forEach((name,i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>render(i);$('.filter').append(b)});render(0);
const events=[
['2026.11','Apple 与浙江大学移动应用创新赛 · 杭州','省级一等奖 / 全国三等奖（团队作品《拾光星球》）'],
['2026.10','Tripothon S1 世界构建黑客松 · 上海','双人手柄休闲探索游戏《口袋星球：漫游》入选 Tripothon S1 全球 Top 100。'],
['2026.10','Way to AGI 1024 · 麦当劳程序员大赛','独立开发并上线像素风点单系统 MM Pixel Order。'],
['2026.09','Swift Coding Club 夏令营 · 上海','以 Swift Playgrounds 开发重力感应游戏 GravitySphere，获夏令营二等奖。'],
['2026.09','Evomap 深圳进化酒馆黑客松','参加游戏赛道，和现场创作者一起打磨可玩的游戏原型。'],
['2026.08','移动应用创新赛复赛夏令营 · 成都','在西南交通大学与 Apple 开发人员交流，《拾光星球》获华中赛区一等奖。'],
['2026.07','StackNest 计划 · 中国国际大学生创业大赛','跟进硬件项目的迭代，承担视觉设计与产品展示。'],
['2026.07','Alibaba Design D20 · 杭州','参加全球设计师峰会，了解产品 IP 矩阵的设计方法。'],
['2026.06','星光计划 BuilderUp · 长沙','参与「余力 SparePower」核心开发，负责界面设计与前端实现。'],
['2026.06','Way to AGI Builder 线上孵化营','作为 HairLab 发起人推进社区建设，同时开展 CitywalkAR 原型设计。'],
['2026.05','抖音 AI 黑客松','带队在 24 小时内完成 AI 染发顾问 Demo，后续迭代为原生 iOS 应用 HairLab。'],
['2026.05','LEV0 智极松 · 一日 MiniCamp','独立完成《云集》Web 原型的概念设计、界面和云朵收藏交互。'],
['2026.03','Lets Vision · 上海','参加设计创意峰会，关注 AI 在视觉创作中的应用。'],
['2026','小红书黑客松 · Urpia','参与情感地图社区的后续迭代，完善交互流程、视觉包装与前端。'],
['实践','视觉与媒体','主导校园歌手大赛海报与短视频制作，参与湖南卫视节目录制，曾在新疆滑雪场做一个月义工。']
];
const planetStore = '<a class="planetStore" href="https://apps.apple.com/us/app/id6802251541" target="_blank" rel="noopener">在美区 App Store 查看 ↗</a>';
const planetPreview = `<div class="planetPreview">
 <button type="button" aria-label="放大拾光星球美区 App Store 截图"><img width="1280" height="913" src="assets/shiguang-us.jpg" alt="拾光星球在美区 App Store 的上架页面和四张 iPhone 界面预览"></button>
 <div><strong>拾光星球</strong><p>用照片、文字和语音记录孩子的每一个「第一次」。沿着时光轴回看日常，也可以在成长星球上找到彼此关联的回忆。</p>${planetStore}</div>
</div>`;
const cloudStore = '<a class="planetStore" href="https://apps.apple.com/us/app/id6797248046" target="_blank" rel="noopener">在美区 App Store 查看 ↗</a>';
const cloudShot = '<img width="1280" height="902" src="assets/cloud-us.jpg" alt="观云 CloudObserver 美区 App Store 上架页面和四张界面预览">';
const cloudPreview = `<div class="planetPreview">
 <button type="button" aria-label="放大观云美区 App Store 截图">${cloudShot}</button>
 <div><strong>观云 CloudObserver</strong><p>活动结束后，《云集》Web 原型经过多轮迭代，孵化出 iOS 应用《观云 CloudObserver》，现已在美区 App Store 上架。</p>${cloudStore}</div>
</div>`;
const gravityPreview=`<div class="planetPreview gravityPreview">
 <button type="button" data-id="gravity" aria-label="查看 GravitySphere 重力星球作品详情"><img src="assets/gravity.jpg" width="1024" height="1536" alt="GravitySphere 重力星球游戏海报"></button>
 <div><strong>GravitySphere · 重力星球</strong><p>倾斜设备改变重力方向，控制小球绕过障碍，穿过星球迷宫。</p>
 <p>游戏通过设备的重力传感器读取倾斜方向，轻微转动手腕就能调整小球的滚动路线。</p></div>
</div>`;
events.forEach(([date,title,desc])=>{
 const preview=title.startsWith('Apple 与浙江大学移动应用创新赛')?planetPreview:title.startsWith('Swift Coding Club')?gravityPreview:title.startsWith('LEV0')?cloudPreview:'';
 $('.timeline').insertAdjacentHTML('beforeend',`<div class="entry"><time>${date}</time><h3>${title}</h3><p>${desc}</p>${preview}</div>`);
});
$$('.planetPreview button:not([data-id])').forEach(button=>button.onclick=()=>show('<div class="planetZoom">'+button.innerHTML+button.parentElement.querySelector('a').outerHTML+'</div>'));
const detail=$('#detail'),player=$('#player'),inside=$('.inside');
function show(content){inside.innerHTML=content;if(!detail.open)detail.showModal();detail.scrollTop=0}
function openWork(p){
 const media=p.id==='relic'?'<video controls playsinline poster="assets/wenwu-illustration.jpg" src="assets/wenwu-video.mp4"></video>':p.img?`<img src="assets/${p.img}" alt="${p.title} 作品展示">`:'';
 if(p.id==='cloud'){
  show(`<div class="info"><div class="tag">${p.tag}</div><h3>${p.title}</h3><p>${p.desc}</p></div>
   <section class="cloudStage"><h4>01　云集 · Web 原型</h4>${media}
    <div class="action"><a href="${p.url}" target="_blank" rel="noopener">体验云集 Web 原型（HTTP）</a><a href="assets/${p.img}" target="_blank" rel="noopener">查看原型大图</a></div></section>
   <section class="cloudStage cloudListing"><h4>02　观云 CloudObserver · iOS 应用</h4>
    <p>拍下一朵云，把当时的天气、地点和观察笔记一起存进天空图鉴。</p>${cloudShot}
    <div class="action">${cloudStore}${window.stopFor?.(p.id)>0?'<button data-travel="cloud">在漫游中查看</button>':''}</div></section>`);
  return
 }
 show(media+`<div class="info"><div class="tag">${p.tag}</div><h3>${p.title}</h3>${p.id==='planet'?'<strong class="awardLine">'+planetAward+'</strong>':''}<p>${p.desc}</p><div class="action">${projectAction(p)}${p.url?'<a href="'+p.url+'" target="_blank" rel="noopener">'+(p.id==='winter'?'在线体验 ↗':'打开原作')+'</a>':''}${p.img?'<a href="assets/'+p.img+'" target="_blank" rel="noopener">查看大图</a>':''}${window.stopFor?.(p.id)>0?'<button data-travel="'+p.id+'">在漫游中查看</button>':''}</div></div>`+(p.id==='planet'?juryFeedback:p.id==='hair'?'<img src="assets/hairlab2.jpg" alt="HairLab 社区界面">':''));
}
function launch(p){
 if(p.play==='lab'){closeSheets();travelTo(stopFor("play"));return}
 player.setAttribute('aria-label',p.id==='deep'?'教室空间材料设计细节':'站内试玩');
 $('.bar .close').setAttribute('aria-label',p.id==='deep'?'关闭细节':'结束试玩');
 $('.bar strong').textContent=p.title;
 $('.bar a').href=p.url||'demos/'+p.play;$('.bar a').textContent=p.url?'打开原作':'单独打开';
 const frame=document.createElement('iframe');frame.title=p.title;frame.src='demos/'+p.play;
 frame.onload=()=>{try{frame.contentWindow.addEventListener('keydown',e=>{if(e.key==='Escape'&&!frame.contentDocument.querySelector('dialog[open]'))player.close()});frame.focus()}catch{}};
 $('.screen').replaceChildren(frame);player.showModal();window.mutePond?.(true);
}
player.onclose=()=>{$('.screen').replaceChildren();window.mutePond?.(false)};
detail.onclose=()=>{if(!detail.open)inside.replaceChildren()};
$$('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
function closeSheets(){for(const d of $$('dialog[open]'))d.close()}
for(const d of $$('#detail,.sheet')){
 d.addEventListener('click',e=>{if(e.target===d)d.close()})
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-id],[data-play]');if(b)b.dataset.id?openWork(find(b.dataset.id)):launch(find(b.dataset.play));
 if(!e.target.closest('#menu'))toggleMenu(false)
});
$('#games').onclick=()=>show('<div class="info gameList"><h3>选择试玩作品</h3>'+games.map(p=>`<button class="row" data-play="${p.id}"><span class="name">${p.title}</span><span>${icon}试玩</span></button>`).join('')+'</div>');
let prev;
$('#boat').onclick=$('#try').onclick=()=>{const choices=games.filter(p=>p!==prev);prev=choices[Math.floor(Math.random()*choices.length)];launch(prev)};
function toggleMenu(v){$('header').classList.toggle('open',v);$('#menu').setAttribute('aria-expanded',v)}
$('#menu').onclick=()=>toggleMenu(!$('header').classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
let notification;
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(notification);notification=setTimeout(()=>t.classList.remove('show'),2100)}
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText('winnieoi2006@gmail.com');toast('已复制邮箱')}catch{let r=document.createRange();r.selectNodeContents($('.email a'));getSelection().removeAllRanges();getSelection().addRange(r);toast('邮箱已选中，请复制')}};
