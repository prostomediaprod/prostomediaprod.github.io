# Generates index.html from data below. Run: python3 _build/build.py
import json, urllib.parse, html, os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
YD='https://disk.yandex.ru/d/2tbH9busZQHBGA'
# Telegram — main contact. Set handle without @ (e.g. 'prostomedia') and rebuild; empty = button hidden.
TELEGRAM='prostomediaprod'
# Optional background photo per service tile: {service title (as in <h3>): image path or (path, css background-position)}. Dark overlay is added by CSS.
SVC_BG={
 'Реклама':'assets/img/svc-reklama.webp',  # кадр из ролика AVA Group («Новогодняя AVA Почта»)
 'Reels · Shorts':('assets/img/svc-reels.webp','left 30%'),  # кадр из Reels «Архетип» (REELS/РИЛС_АРХЕТИП2.mp4, 0:07.5) — мужчина в очках, +контраст/насыщенность
 'Клипы':('assets/img/svc-klipy.webp','center 30%'),  # клип «Казачья свадьба», 2:43
 'Корпоративное видео':('assets/img/svc-korp.webp','center 30%'),  # реклама «Инсити», 0:18 — строители в касках на объекте
 'Ивенты и репортажи':('assets/img/svc-event.webp','center 20%'),  # репортаж ЖК «Победа» 9 мая, 0:53 — вокалист
 'Документальное кино':('assets/img/svc-doc.webp','center'),  # док. фильм «Кутх. Легенда об океане», 14:41 — сёрфер
 'Фотосъёмка':('assets/img/svc-photo.webp','center 25%'),  # ПРОСТО_ФОТО/Студийная & Фешн/Ind8.jpg
 'Монтаж':('assets/img/svc-montazh.webp','center'),  # фильм «Использование современных технологий…», 41:10 — пульт с фейдерами крупно
 'ИИ-видео':('assets/img/svc-ai.webp','68% center'),  # generated illustration — абстрактные пятна, плёнка и кнопка play на графите
}
V='/ПРОСТО_ВИДЕОПРОИЗВОДСТВО'
def yd(p): return YD+urllib.parse.quote(p)
# (slug, title, category, cat-label, duration, orientation, local?, yandex path, note)
WORKS=[
 ('reklama-ava-group','AVA Group','ads','Реклама','1:29','h',True,V+'/Рекламные ролики & фильмы/РЕКЛАМА_AVA_Group.mp4',''),
 ('reklama-rzhd-sochi-biznes-zal','РЖД · Сочи — бизнес-зал','ads','Реклама','1:51','h',True,V+'/Рекламные ролики & фильмы/РЕКЛАМА_РЖД_СОЧИ_Бизнес зал.mp4',''),
 ('reportazh-ogorod-semka-oblozhek','«Огород» — съёмка обложек','event','Репортаж','0:40','h',True,'',''),
 ('reportazh-zhk-pobeda-9-maya','ЖК «Победа» — 9 мая','event','Репортаж','1:16','h',True,V+'/Рекламные ролики & фильмы/РЕПОРТАЖ_ЖК «ПОБЕДА» 9 мая.mp4',''),
 ('kazachya-svadba-klip','«Казачья свадьба»','clip','Клип','3:53','h',False,V+'/Клипы/Казачья свадьба_клип.mp4',''),
 ('rils-studiya','Reels · «Студия»','reels','Reels','0:46','v',True,V+'/REELS/РИЛС_СТУДИЯ.mp4',''),
 ('rils-10','Reels № 10','reels','Reels','0:30','v',True,V+'/REELS/РИЛС 10.mp4',''),
 ('rils-studiya3','Reels · «Студия» 3','reels','Reels','0:18','v',True,V+'/REELS/РИЛС_СТУДИЯ3.mp4',''),
 ('rils-studiya2','Reels · «Студия» 2','reels','Reels','0:10','v',True,V+'/REELS/РИЛС_СТУДИЯ2.mp4',''),
 ('rils-malinovoe-utro','Reels · «Малиновое утро»','reels','Reels','1:37','v',False,V+'/REELS/РИЛС_Малиновое утро.mov',''),
 ('rils-arhetip1','Reels · «Архетип» — серия','reels','Reels','18 роликов','v',False,V+'/REELS',''),
 ('rolik-volonter','«Волонтёр»','social','Социальный ролик','3:31','h',False,V+'/Социальные ролики/РОЛИК_Волонтер.mp4',''),
 ('otchetnik-nl-denis-yunusov','NL · Денис Юнусов','event','Отчётный ролик','3:57','h',False,V+'/Рекламные ролики & фильмы/ОТЧЕТНИК_NL_Денис Юнусов.mp4',''),
 ('reklama-unigate300-obzor','Unigate 300 — обзор','ads','Реклама','2:23','h',False,V+'/Рекламные ролики & фильмы/РЕКЛАМА_Unigate300_Обзор.mp4',''),
 ('reklama-tehnoprom-chpu-korotkiy-rolik','Технопром · ЧПУ','ads','Реклама','2:04','h',False,V+'/Рекламные ролики & фильмы/РЕКЛАМА_Технопром_ЧПУ_Короткий ролик.mp4',''),
 ('film-gymwars','GYMWARS','film','Фильм','14:22','h',False,V+'/Рекламные ролики & фильмы/ФИЛЬМ_GYMWARS.mp4',''),
 ('film-zabara-auto','ZABARA AUTO','film','Фильм','12:04','h',False,V+'/Рекламные ролики & фильмы/ФИЛЬМ_ZABARA AUTO.mp4',''),
 ('film-kuth-titry-angl-film','«Кутх. Легенда об океане»','film','Документальный фильм · 2022','20:59','h',False,V+'/Документальные проекты/ФИЛЬМ_КУТХ ТИТРЫ англ фильм.mp4','Камчатка, Халактырский пляж. Киноэссе об экологической катастрофе через призму этнической сказки.'),
 ('film-ranennoe-detsvo','«Раненое детство»','film','Документальный фильм','21:10','h',False,V+'/Документальные проекты/ФИЛЬМ_Раненное детсво.mp4',''),
 ('film-sohranenie-tradicii-narodnogo-tanca','«Сохранение традиций народного танца»','film','Документальный фильм','36:00','h',False,V+'/Документальные проекты/ФИЛЬМ_Сохранение традиций народного танца.mp4',''),
 ('film-kulturnoe-nasledie-yuga-rossii','«Культурное наследие Юга России»','film','Документальный фильм','52:57','h',False,V+'/Документальные проекты/ФИЛЬМ_Культурное наследие Юга России.mp4',''),
 ('film-ispolzovanie-sovremennyh-tehnologiy','«Современные технологии в проектировании массовых мероприятий»','film','Документальный фильм','43:18','h',False,V+'/Документальные проекты/ФИЛЬМ_ИСПОЛЬЗОВАНИЕ СОВРЕМЕННЫХ ТЕХНОЛОГИЙ В ПРОЕКТИРОВАНИИ МАССОВЫХ СОБЫТИЙНЫХ МЕРОПРИЯТИЙи.mov',''),
]
FILTERS=[('all','Все'),('ads','Реклама'),('reels','Reels'),('film','Фильмы'),('clip','Клипы и соцролики'),('event','Репортажи')]
PH=json.load(open(os.path.join(ROOT,'_build','photos.json')))
PHCAT={'art':'Авторская','portrait':'Портрет и фешн','love':'Love story','brand':'Бренды и предметка','interior':'Интерьер'}
e=html.escape
cards=[]
for idx,(slug,title,cat,label,dur,ori,local,path,note) in enumerate(WORKS):
    fcat='clip' if cat in('clip','social') else cat
    attrs=f'data-cat="{fcat}"'
    more=' is-more' if idx>=12 else ''
    if local:
        act=f'<button class="work__btn" type="button" data-video="assets/video/{slug}.mp4" data-orient="{ori}" data-title="{e(title)}" aria-label="Смотреть: {e(title)}"><span class="play" aria-hidden="true"></span></button>'
        badge='<span class="work__badge">▶ Смотреть</span>'
    else:
        act=f'<a class="work__btn" href="{yd(path)}" target="_blank" rel="noopener" aria-label="Открыть на Яндекс Диске: {e(title)}"><span class="play play--ext" aria-hidden="true"></span></a>'
        badge='<span class="work__badge work__badge--ext">Яндекс Диск ↗</span>'
    poster=f'assets/img/v-{slug}.webp'
    cards.append(f'''<article class="work work--{ori}{more}" {attrs}>
  <div class="work__media"><img src="{poster}" alt="{e(title)} — кадр" loading="lazy" decoding="async">{act}<span class="work__dur">{e(dur)}</span></div>
  <div class="work__meta"><span class="work__cat">{e(label)}</span><h3 class="work__title">{e(title)}</h3>{f'<p class="work__note">{e(note)}</p>' if note else ''}{badge}</div>
</article>''')
photos=[]
for p in PH:
    photos.append(f'<figure class="shot" data-full="assets/img/ph-{p["id"]}.webp"><img src="assets/img/ph-{p["id"]}-t.webp" width="{p["w"]}" height="{p["h"]}" alt="Фото: {PHCAT[p["cat"]].lower()}" loading="lazy" decoding="async"><figcaption>{PHCAT[p["cat"]]}</figcaption></figure>')
tpl=open(os.path.join(ROOT,'_build','index.tpl.html'),encoding='utf-8').read()
out=tpl.replace('{{FILTERS}}',''.join(f'<button type="button" class="chip{" is-active" if k=="all" else ""}" data-filter="{k}" aria-pressed="{"true" if k=="all" else "false"}">{v}</button>' for k,v in FILTERS))
out=out.replace('{{WORKS}}','\n'.join(cards)).replace('{{PHOTOS}}','\n'.join(photos)).replace('{{YD}}',YD).replace('{{YDV}}',yd(V)).replace('{{YDP}}',yd('/ПРОСТО_ФОТО'))
import re as _re
for _title,_img in SVC_BG.items():
    _pat=_re.compile(r'<article class="svc__item">(<span class="svc__n">[^<]*</span><h3>'+_re.escape(_title)+'</h3>)')
    _path,_pos=(_img if isinstance(_img,tuple) else (_img,'center'))
    out,_n=_pat.subn(lambda m: f'<article class="svc__item svc__item--img" style="--bg:url(/{_path});--bgpos:{_pos}">'+m.group(1),out)
    assert _n==1, 'service not found: '+_title
tg=(f'<a class="cbtn cbtn--main" href="https://t.me/{TELEGRAM}" target="_blank" rel="noopener"><span class="cbtn__k">Telegram</span><span class="cbtn__v">@{TELEGRAM} ↗</span></a>\n      ' if TELEGRAM else '')
out=out.replace('{{TELEGRAM}}',tg).replace('{{PHONE_MAIN}}','' if TELEGRAM else ' cbtn--main')
open(os.path.join(ROOT,'index.html'),'w',encoding='utf-8').write(out)
films=open(os.path.join(ROOT,'_build','dokumentalnye-filmy.tpl.html'),encoding='utf-8').read()
open(os.path.join(ROOT,'dokumentalnye-filmy.html'),'w',encoding='utf-8').write(films)
print('ok',len(cards),len(photos),'films')
