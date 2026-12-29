try { if (localStorage.getItem('portal_tema') === '"acik"') document.documentElement.dataset.tema = 'acik'; } catch {}   // renk seçimi, sayfa çizilmeden önce
/* Türkçe yazıları diğer dillerde İngilizce gösterir. Yeni bir çeviri eklemek için SOZLUK içine satır ekleyin.
   R4'ün kendi yazdığı mesajlar olduğu gibi kalır. */
(() => {
const SOZLUK = `
Saldırı|Attack
Savunma|Defense
Boş|Empty
Bizdeki tesisler|Our facilities
Bu ittifakta kayıtlı tesis yok.|No facility recorded for this alliance.
İnşaat|Construction
Araştırma|Tech
Sefer|Expedition
Eğitim|Training
Toplama|Gathering
Üretim|Production
İnşaat hızı|Construction speed
Araştırma hızı|Research speed
Yürüyüş hızı|March speed
Asker eğitim hızı|Training speed
Toplama hızı|Gathering speed
Kaynak üretimi|Resource production
Koruma bitiyor:|Protection ends:
Saldırıya açık, kapanır:|Open to attack, closes in:
Savaş sürüyor|Battle in progress
Hisar ve kale savaşları|Fortress and stronghold battles
4 kale|4 strongholds
12 hisar|12 fortresses
Sezonda 2 puan|2 season points
Sezonda 1 puan|1 season point
İttifakların gücü|Alliance power
Dağıtım bu sıraya göre başlar. Boş bıraktığın ittifaka tesis verilmez.|Sharing starts in this order. An alliance left empty gets no facility.
Eşit dağıt|Share equally
Öneri: boşları doldur|Suggest: fill the empty ones
🤖 Tesis soru botu|🤖 Facility question bot
Sor|Ask
Onayla ve yayınla|Approve and publish
🕘 Kim neyi değiştirdi (son 40)|🕘 Who changed what (last 40)
Öncesine dön|Restore previous
📈 Katılım ve güç takibi|📈 Attendance and power tracking
⚖️ Dağıt|⚖️ Share
🏭 Tesisler|🏭 Facilities
🏰 Kale|🏰 Castle
📜 Diğer|📜 More
Güçleri yaz, yöntemi seç|Enter power, pick a method
Kim hangi bonusu alıyor?|Who gets which bonus?
+ Başka ittifak ekle|+ Add another alliance
🔒 Sabit|🔒 Keep
Oyundaki adın|Your in-game name
Değişiklik listesinde görünür|Shown in the change list
Güce göre dağıt|Share by power
Sırayı bir kaydır|Rotate by one
Eyaletinde kaç tane var?|How many are in your state?
Şimdi alındı|Captured now
Değişmesin|Keep fixed
Haftalık savaşlar|Weekly battles
Kale savaşları (4)|Stronghold battles (4)
Hisar savaşları (12)|Fortress battles (12)
Dağıtıldı. Kontrol edip kaydet.|Shared out. Check and save.
Önce en az bir ittifakın gücünü yaz.|Enter the power of at least one alliance first.
Saat girilmedi|No time entered
Kadro yayında|Lineup published
Kadro bekleniyor|Lineup pending
Kadro henüz yayınlanmadı. Yayınlanınca görevin burada görünür. Şimdilik binaları öğrenebilirsin.|The lineup is not published yet. Your task will appear here. Meanwhile you can learn the buildings.
📅 Takvimime ekle|📅 Add to my calendar
Google Takvim|Google Calendar
iPhone / diğer takvim|iPhone / other calendar
Kullandım|Mark as used
✓ Kullandım|✓ Used
☀️ Açık renk|☀️ Light theme
🌙 Koyu renk|🌙 Dark theme
📲 Uygulama gibi ekle|📲 Add as an app
Uygulama gibi ekle|Add as an app
Siteyi Safari ile aç.|Open the site in Safari.
Alttaki paylaş düğmesine bas (yukarı ok).|Tap the share button (up arrow).
“Ana Ekrana Ekle”yi seç.|Choose “Add to Home Screen”.
Siteyi Chrome ile aç.|Open the site in Chrome.
Sağ üstteki üç noktaya bas.|Tap the three dots at the top right.
“Ana ekrana ekle” ya da “Uygulamayı yükle”yi seç.|Choose “Add to Home screen” or “Install app”.
Kale, 74 tesis, koruma süreleri ve haftalık savaşlar.|Castle, 74 facilities, protection times and weekly battles.
Yetenek, karşılaştırma, yıldız hesabı|Skills, comparison, star calculator
Diğer: yanıtlar, ayarlar|More: answers, settings
Oyuncu listesi, planlar ve kurallar tek bir yazı dosyası olarak iner.|Players, plans and rules download as one text file.
🤖 Yardımcı|🤖 Assistant
Plan kontrolü|Plan check
Yedek öner|Suggest a sub
Takımlara böl|Split into teams
Mesaj hazırla|Write a message
Savaş sonuçları|Battle results
Rakip notları|Rival notes
🤖 Sohbeti özetle|🤖 Summarize chat
✓ Sorun yok. Plan hazır.|✓ No problems. The plan is ready.
Etkinlik saati seçilmemiş.|No event time set.
Etkinlik saati geçmişte kalmış.|The event time is in the past.
Kim gelemiyor?|Who can't come?
Yerine koy|Put in place
Uygun oyuncu kalmamış. Tüm oyuncular listesine yeni kişi ekleyin.|No suitable player left. Add someone to the All players list.
Böl|Split
Bunu uygula|Apply this
Yer kalmayanlar:|No room for:
Toplam güçler dengeli olacak şekilde bölündü.|Split so that total power is balanced.
✓ Uygulandı. İstemezsen Geri al.|✓ Applied. Use Undo if you don't want it.
Nasıl olsun?|What style?
Kısa ve net|Short and clear
Heveslendirici|Motivating
Ayrıntılı, herkesin yeri yazılı|Detailed, with everyone's place
Sadece hatırlatma|Just a reminder
Yaz|Write
Eklemek istediğin (isteğe bağlı)|Anything to add (optional)
Yeni sonuç ekle|Add a new result
Etkinlik bitince puan listesinin ekran görüntülerini seç. Resimler Google’a gönderilir.|After the event, choose screenshots of the score list. The images are sent to Google.
Resimleri oku|Read images
Elle yaz|Type by hand
Kayıtlı sonuçlar|Saved results
Sonucu kontrol et|Check the result
Bizim puan|Our score
Rakip puan|Rival score
Sonuç yazılmamış|No outcome entered
Savaş özeti yaz|Write battle summary
Bu sonucu sil|Delete this result
← Sonuçlar|← Results
Yeni not|New note
Rakip ittifakın adı|Rival alliance name
İstersen üye listesinin ekran görüntülerini de seç. Resimler Google’a gönderilir.|You can also choose screenshots of its member list. The images are sent to Google.
Kayıtlı rakipler|Saved rivals
Sohbet özeti|Chat summary
Bu odadaki son 100 mesaj özetlenir. Mesajlar Google’a gönderilir.|The last 100 messages in this room are summarized. The messages are sent to Google.
Özetle|Summarize
Ne konuşuldu|What was discussed
Kararlar|Decisions
Kazandık|We won
Kaybettik|We lost
Belirsiz|Unclear
+ Oyuncu|+ Player
Ekran görüntüsünü yapay zeka okusun (resim Google’a gönderilir)|Let AI read the screenshot (the image is sent to Google)
🤝 İttifaklar|🤝 Alliances
Bütün ittifaklar tek yerde. Bir düğmeye basınca o ittifaka geçersin.|All alliances in one place. A button switches you to that alliance.
Yayındaki planlar|Published plans
Yayında plan yok|No published plan
Sıradaki etkinlik|Next event
Tarih girilmemiş|No date entered
Son mesaj|Last message
Henüz mesaj yok|No messages yet
Etkinliklerini aç|Open events
Sohbet odasını aç|Open chat room
Yeni|New
Kodu kullan (resmi site)|Redeem a code (official site)
Güncel kod listesi (wostools.net)|Current code list (wostools.net)
Tüm oyuncular|All players
Eklediğiniz her oyuncu burada kalır. Aynı oyuncu ikinci kez eklenmez.|Every player you add stays here. The same player is never added twice.
Yeni oyuncu|New player
Düzenle / sil|Edit / delete
✓ Bitti|✓ Done
İsmi veya gücü yazarak düzelt. ✕ oyuncuyu bütün listelerden siler.|Type to fix a name or power. ✕ deletes the player from every list.
Silindi:|Deleted:
Geri getir|Restore
✓ Kayıtlı oyuncu|✓ Saved player
+ Yeni oyuncu|+ New player
İsim boş, eklenmez|No name, will not be added
Listede benzeri var:|Similar saved player:
Aynı kişi|Same person
Farklı kişi|Different person
Turuncu satırda seçim yapın: aynı kişi mi, farklı kişi mi?|Choose on the orange line: same person or different person?
✓ Zaten kayıtlı, tekrar eklenmedi.|✓ Already saved, not added again.
✓ İki kayıt birleştirildi.|✓ The two records were merged.
Bu isimde bir oyuncu zaten var. İkisi tek kayıt olsun mu?|A player with this name already exists. Merge the two records?
Savaş alanı|Battlefield
Oyuncu veya kişi sayısı değiştirmek için binaya dokun.|Tap a building to change its players or size.
Hepsini kaldır|Clear all
Hepsini seç|Select all
Seçmek için dokun|Tap to select
Oyuncular|Players
Takımlar|Teams
Binalar|Buildings
Liste|List
Harita|Map
Görünüm|View
Ekran görüntüsü|Screenshot
Kayıtlı liste|Saved list
Yapıştır|Paste
Oyuna atılacak liste|List for game chat
Saat ve mesaj|Time and message
Diğer: yoklama, yanıtlar, ayarlar|More: attendance, answers, settings
Oyuncuları dağıt|Assign players
Yeniden dağıt|Assign again
Kopyala|Copy
Açıkta kalan oyuncu var. Kişi sayısını artırıp yeniden dağıt.|Some players are not placed. Raise the numbers and assign again.
Önce oyuncuları ekleyin.|Add players first.
Önce en az bir bina açın.|Open at least one building first.
Kayıtlı oyuncular: güç, lider ★, sil|Saved players: power, leader ★, delete
Yoklama: kim geldi?|Attendance: who came?
Binalar: adı, kişi sayısı, yeri|Buildings: name, size, position
Takımlar: adı, kişi sayısı, görevleri|Teams: name, size, tasks
💬 Sohbet|💬 Chat
👥 Kayıtlı listeden seç|👥 Choose from saved list
Önemli binaya daha çok kişi verin. Adına dokunursanız bina kapanır.|Give important buildings more players. Tap a name to close it.
Kapalı|Closed
Dokunduğunuz oyuncu bu lejyona girer ya da çıkar.|Tap a player to add or remove from this legion.
Hepsini seç|Select all
Seçimi temizle|Clear selection
📋 Hepsini kopyala|📋 Copy all
Oyun kabul etmezse parçalara böl|Split into parts if the game rejects it
Tek parça göster|Show as one
Açıkta kalan oyuncu var. Yukarıdan binaların kişi sayısını artırın, sonra tekrar ata.|Some players are not placed. Raise building sizes above, then assign again.
Kayıtlı oyuncu yok. Ekran görüntüsü ya da listeyle ekleyin.|No saved players. Add them by screenshot or list.
📋 Oyuna atılacak liste|📋 List for game chat
📋 Listeyi kopyala|📋 Copy the list
Bazı binalarda yalnız lider var. Birkaç bina kapatırsanız her lidere destek düşer.|Some buildings only have a leader. Close a few so every leader gets support.
1. Açık binaları seç|1. Choose open buildings
1. Açık takımları seç|1. Choose open teams
3. Dağıt|3. Assign
2. Oyuncuları al|2. Get players
⚡ Liderleri ve destekleri ata|⚡ Assign leaders and support
Değiştirmek için binaya dokun.|Tap a building to change it.
4. Saati kontrol et ve yayınla|4. Check the time and publish
⚙ Diğer: harita, yoklama, yanıtlar, ayarlar|⚙ More: map, attendance, answers, settings
👥 Kayıtlı oyuncular: güç, lider ★, sil|👥 Saved players: power, leader ★, delete
📷 Ekran görüntüsünden al|📷 From screenshot
Bu lejyonda yalnızca bu listedekiler olsun|Only these players are in this legion
Bu lejyonun yerleşimini boşalt|Clear this legion
Bu lejyonun yerleşimi boşaltılsın mı?|Clear this legion?
Lider yok|No leader
Önce oyuncuları ekleyin.|First get the players (step 2).
Önce en az bir bina açın.|First open at least one building (step 1).
✓ Atandı.|✓ Assigned.
🔑 R4/R5 şifreleri|🔑 R4/R5 passwords
Şifreyi değiştir|Change password
Sıfırla|Reset
Yeni şifreyi kaydet|Save new password
✅ Şifre değişti.|✅ Password changed.
✅ Yeni şifre (bir kez görünür, not edin):|✅ New password (shown once, write it down):
İttifakımız|Our alliance
Ortak sohbet|All alliances
Bütün ittifakların R4/R5'leri okur ve yazar.|R4/R5 of every alliance read and write here.
Yalnızca kendi ittifakınızın R4/R5'leri görür.|Only the R4/R5 of your alliance see this.
Oyundaki adınız|Your in-game name
Mesaj yazın|Write a message
Gönder|Send
Henüz mesaj yok. İlk mesajı siz yazın.|No messages yet. Write the first one.
Sohbet henüz kurulmadı. Kurucu veritabanı komutunu çalıştırmalı.|Chat is not set up yet. The founder must run the database command.
Mesajı sil|Delete message
Mesaj silinsin mi?|Delete this message?
Silinemedi.|Could not delete.
Önce oyundaki adınızı yazın.|First write your in-game name.
🌐 Çevir|🌐 Translate
🌐 Çevriliyor...|🌐 Translating...
🌐 Google Çeviri'de aç|🌐 Open in Google Translate
📜 Kurallar|📜 Rules
Kurallar|Rules
İttifak kuralları|Alliance rules
Katılmadan önce oku.|Read before joining.
Yeni üyeler için|For new members
Henüz kural yazılmadı.|No rules yet.
Her satıra bir kural yazın. Üyeler sitedeki Kurallar sayfasında okur.|One rule per line. Members read them on the Rules page.
Örnek: Etkinliğe gelemeyecek olan önceden bildirir.|Example: If you cannot attend an event, say so in advance.
Kaydet ve yayınla|Save and publish
Yedek al|Back up
Oyuncu listesi, planlar, yoklama ve kurallar tek bir yazı dosyası olarak iner.|Players, plans, attendance and rules download as one text file.
Yedeği indir|Download backup
Kurallar henüz okunmadı, tekrar açın.|Rules not loaded yet, open the tab again.
🙋 Katılım yanıtları|🙋 RSVP answers
Yanıtlara göre yerleştir|Place using answers
Yenile|Refresh
Henüz yanıt yok.|No answers yet.
✓ Yerleştirildi. Tekrar Yayınla.|✓ Placed. Publish again.
✅ Yoklama: kim geldi?|✅ Attendance: who came?
Etkinlik bitince gelmeyenlerin işaretini kaldırın ve kaydedin.|After the event, untick whoever did not come and save.
Yoklamayı kaydet|Save attendance
Devamsızlık|Absences
Kayıtlı devamsızlık yok.|No absences recorded.
✓ Yoklama kaydedildi.|✓ Attendance saved.
Geliyorum|I'm coming
Gelemiyorum|I can't come
Önce yukarıdaki kutuya oyundaki adını yaz.|First type your in-game name in the box above.
Gönderilemedi, tekrar dene.|Could not send, try again.
Eyalet Portalı|State Portal
Operasyon odası|War room
Operasyon odasını aç|Open the war room
Yönetim|Admin
Etkinlik planı|Event plan
📋 Etkinlik planı|📋 Event plan
🛡 Tesisler ve kale|🛡 Facilities and castle
Tesisler ve kale|Facilities and castle
← Site|← Site
Çıkış|Log out
← Etkinlikler|← Events
← Hesaplayıcılar|← Calculators
R4 / R5 girişi|R4 / R5 login
İttifak|Alliance
Kurucu e-postası|Founder e-mail
Şifre|Password
Gir|Log in
Kurucuyum|I am the founder
Giriş yapılıyor...|Logging in...
Şifre yanlış.|Wrong password.
Bu hesabın yetkisi yok.|This account has no access.
Oturum süresi doldu. Tekrar girin, yaptıklarınız duruyor.|Session expired. Log in again, your work is kept.
Oturum süresi doldu.|Session expired.
Başlangıç dosyası okunamadı.|Could not read the starter file.
Kaydedilemedi. İnternetinizi kontrol edip tekrar deneyin.|Not saved. Check your internet and try again.
✓ Kaydedildi. Sitede görünüyor.|✓ Saved. It is visible on the site.
✓ Kaydedildi|✓ Saved
Kaydediliyor...|Saving...
⚠ Kaydedilemedi|⚠ Not saved
Yükleniyor...|Loading...
Kopyalandı.|Copied.
Kopyalanamadı.|Could not copy.
✓ Kopyalandı|✓ Copied
Kopyala|Copy
Kopyalanamadı, metni elle seçin.|Could not copy, please select the text.
Bu bölüm tüm eyalet için ortaktır; yaptığınız değişikliği herkes görür.|This section is shared by the whole state; everyone sees your changes.
Kale ve taretler|Castle and turrets
Tesisler|Facilities
Kurallar|Rules
NAP bilgisini kaydet|Save NAP
Oyun sohbeti için kopyala|Copy for game chat
Her satıra bir kural|One rule per line
Kilitli|Locked
Sahibi (ittifak)|Owner (alliance)
İttifak etkinlikleri|Alliance events
Her etkinliğin planı hazır. Birine dokun, düzenle ve yayınla.|Every event has a ready plan. Tap one, edit it and publish.
Plan hazır. İstediğini değiştir, sonra alttaki|The plan is ready. Change what you like, then press
Yayınla|Publish
düğmesine bas. Değişiklikler kendiliğinden kaydedilir.|below. Changes are saved automatically.
1. Oyuncuları al|1. Get players
📷 Ekran görüntüsünden al|📷 From screenshot
📋 Listeden yapıştır|📋 Paste a list
2. Binaları seç|2. Choose buildings
2. Takımları seç|2. Choose teams
Dokunarak aç ya da kapat. Her seçili binaya bir|Tap to turn on or off. Each chosen building gets a
★ ralli lideri|★ rally leader
ve ondan güçsüz destek oyuncuları kendiliğinden atanır.|and weaker support players automatically.
Etkinlik saati (UTC)|Event time (UTC)
Herkese görünecek mesaj|Message for everyone
Gizli not (sadece R4/R5 görür)|Private note (R4/R5 only)
Gizli not|Private note
Yayından kaldır|Unpublish
İsimleri değiştirmek için haritada bir binaya dokun.|To change names, tap a building on the map.
Bina bilgileri: neyin ne işe yaradığı|Building info: what each one does
Bina bilgileri|Building info
Bekleyenler|Waiting
İsme dokun, sonra binaya dokun.|Tap a name, then tap a building.
Yedekler|Substitutes
Yedek|Substitute
👥 Oyuncular: ekle, çıkar, kim katılıyor|👥 Players: add, remove, who joins
Otomatik dağıtım şekli|Auto-assign mode
Dağıtım şekli|Assign mode
Lejyonlar dengeli|Balanced legions
Güçlüler 1. lejyona|Strongest into legion 1
📷 Ekran görüntüsünden|📷 From screenshot
Listeden yapıştır|Paste a list
Elle ekle|Add by hand
Her satıra bir oyuncu ve gücü:|One player and power per line:
Ahmet 245M|John 245M
Bu etkinliğe yalnızca bu listedekiler katılsın|Only the players in this list join this event
Ekle|Add
Okunanları kontrol edin|Check what was read
, yanlışları düzeltin, sonra ekleyin.|, fix mistakes, then add.
Listeye ekle|Add to list
Vazgeç|Cancel
★ “önce bu oyuncu lider olsun” demektir. “Katılıyor / Yedek / Katılmıyor” seçimi yalnızca bu etkinlik içindir.|★ means “pick this player as leader first”. “Joining / Substitute / Not joining” applies to this event only.
İsim ara|Search name
İsim|Name
Güç|Power
Ralli lideri|Rally leader
Sil|Delete
Katılıyor|Joining
Yedek olsun|Substitute
Katılmıyor|Not joining
Oyuncu adı|Player name
Bu isimde oyuncu yok.|No player with this name.
Henüz oyuncu yok. Yukarıdan ekleyin.|No players yet. Add them above.
Henüz oyuncu yok. Üstteki düğmelerle ekle.|No players yet. Use the buttons above.
Oyuncu bulunamadı. Daha net bir görüntü deneyin.|No players found. Try a clearer screenshot.
Herkes yerleşti.|Everyone is assigned.
Önce “Oyuncular” kutusundan oyuncu ekleyin.|First add players in the “Players” box.
Önce oyuncu ekleyin.|First add players.
Önce bir veya birkaç isme dokunun.|First tap one or more names.
Kimse yok.|Nobody.
Bekleyen yok. Başka binadan çıkarırsan burada görünür.|Nobody waiting. Remove someone from another building to see them here.
Bu binada|In this building
Eklemek için dokun|Tap to add
Tamam|Done
★ Lider|★ Leader
☆ Lider yap|☆ Make leader
Bu etkinliğin bütün yerleşimi boşaltılsın mı?|Clear all assignments of this event?
Mevcut yerleşim değişsin mi? (Geri al ile dönebilirsiniz)|Replace the current assignments? (Undo brings them back)
Bu resim açılamadı.|Could not open this image.
🏰 Binalar: adı, kişi sayısı, yeri|🏰 Buildings: name, size, position
🏰 Takımlar: adı, kişi sayısı, görevleri|🏰 Teams: name, size, tasks
Binalar hazır gelir. İstersen adını, kişi sayısını ve sırasını değiştir. Üstteki bina otomatik dağıtımda önce dolar.|Buildings come ready. You can change name, size and order. The top one is filled first.
Binaları sürükleyerek yerini değiştir.|Drag buildings to move them.
Harita resmi koy|Set map image
Resmi kaldır|Remove image
+ Bina ekle|+ Add building
+ Takım ekle|+ Add team
Hazır haline döndür|Reset to default
Binalar hazır haline dönsün mü? Bu etkinliğin yerleşimi de boşalır.|Reset buildings to default? Assignments of this event are cleared too.
Bina adı|Building name
Takım adı|Team name
Yeni binanın adı|Name of the new building
Kişi|Players
Önceliği artır|Higher priority
Önceliği azalt|Lower priority
Binayı sil|Delete building
💬 Oyun sohbetine kopyala|💬 Copy to game chat
Haritayı resim olarak indir|Download map as image
⚡ Otomatik dağıt|⚡ Auto assign
Geri al|Undo
Seçileni çıkar|Remove selected
Yedeğe al|Move to substitutes
Boşalt|Clear
📢 Yayınla|📢 Publish
✓ Bu plan sitede yayında. Değiştirirsen tekrar Yayınla.|✓ This plan is live on the site. Publish again after changes.
Henüz yayınlanmadı.|Not published yet.
Önce oyuncuları binalara yerleştirin.|First assign players to buildings.
internet yok|no internet
Yayından kaldırıldı.|Unpublished.
✓ Yayınlandı. Sitede plan ve takvimde görünüyor.|✓ Published. Visible on the site and in the calendar.
Plan yayınlandı ama takvime yazılamadı.|Published, but the calendar could not be updated.
Önce etkinlik saatini seçin.|First choose the event time.
Sitede yayında|Live on site
❄ Takımını bul, aşamalara göre görevini yap|❄ Find your team and follow the phases
Herkes görevli olduğu binaya gitsin. 15. dakikada Dökümhane açılır.|Go to your assigned building. The Foundry opens at minute 15.
Önce tarafsız binaları alın. Sonra Hisar, en son Donmuş Kale.|Take neutral buildings first. Then the Fortress, the Frozen Citadel last.
Görev yerinizde kalın, ralli çağrılarına katılın.|Stay at your post and join rally calls.
Ralli liderleri ralli açar, herkes kendi grubunun rallisine katılır.|Leaders start rallies, everyone joins their own group.
Grubunuzdaki üyelere takviye gönderin.|Send reinforcements to members of your group.
Görevli olduğunuz koridora yerleşin.|Take your assigned lane.
Yayınlanan etkinlik planını aç, oyundaki adını yazıp görevini bul.|Open the published plan and type your game name to find your task.
Kayıtlı tarihler üstte, oyundaki tüm etkinlikler altta.|Scheduled dates on top, all game events below.
Savaşlarda neyin ne işe yaradığını buradan öğren.|Learn what each building does in battle.
Kodu kopyala, oyunda kullan.|Copy the code and use it in game.
Kale, tesisler ve eyalet kuralları.|Castle, facilities and state rules.
Lejyonlar, oyuncular ve güçleri.|Legions, players and power.
Yükseltmeden önce ne kadar gerektiğini hesapla.|Calculate what you need before upgrading.
Henüz yayınlanmış plan yok|No published plan yet
Hangi ittifak plan yayınlarsa haritası ve görevleri burada görünür.|Plans published by any alliance appear here with map and tasks.
Adını yaz, görevini gör|Type your name to see your task
Adını yaz|Type your name
Bu isim planda yok.|This name is not in the plan.
Menü|Menu
Ara|Search
Dil|Language
Sonuç yok|No results
Araç veya etkinlik ara|Search tools or events
Hesaplayıcı listesini aç/kapat|Show/hide calculators
Hesaplayıcı|Calculator
Diğer|Other
Tümü|All
Kişisel|Personal
Kişisel etkinlikleri|Personal events
Ne yapılır, binalar ve bonuslar|What to do, buildings and bonuses
Örnek kod|Sample code
Örnek talimat: ilk 5 dakika puan binalarını alın.|Sample: take the point buildings in the first 5 minutes.
Örnek kural: NAP üyelerine saldırı yok|Sample rule: no attacks on NAP members
Örnek site: veriler uydurma, hiçbir şey kaydedilmez. Operasyon odasına herhangi bir şifreyle girilir.|Sample site: fake data, nothing is saved. Any password opens the war room.
İmparatorluk Dökümhanesi|Imperial Foundry
Prototip Alanı (sol)|Prototype Site (left)
Prototip Alanı (sağ)|Prototype Site (right)
Prototip Alanı|Prototype Site
Onarım|Repair Station
Kazan Dairesi|Boiler Room
Aktarma İstasyonu|Transit Station
Mühimmat Deposu|Munitions Depot
Paralı Asker Kampı|Mercenary Camp
En çok puanı verir. 15. dakikada açılır.|Gives the most points. Opens at minute 15.
İlk alma 9.000, dakikada 1.800|First capture 9,000, then 1,800/min
İlk alma 6.000, dakikada 1.200|First capture 6,000, then 1,200/min
İlk alma 3.000, dakikada 600|First capture 3,000, then 600/min
İlk alma 1.200, dakikada 240|First capture 1,200, then 240/min
Dökümhanenin yanındaki yüksek puanlı bina.|High value building next to the Foundry.
Onarım Tesisi. Baştan açık, düzenli puan getirir.|Repair Facility. Open from the start, steady points.
Elinizdeyken bina alma süresi 2 dakika yerine 1 dakika olur.|While you hold it, capture time is 1 minute instead of 2.
Işınlanma bekleme süresi yarıya iner.|Teleport cooldown is halved.
Askerleriniz %15 fazla hasar verir, %15 az hasar alır. 15. dakikada açılır.|Your troops deal 15% more and take 15% less damage. Opens at minute 15.
Paralı askerler düşman binalarına saldırıp savunmasını düşürür. 15. dakikada açılır.|Mercenaries attack enemy buildings and weaken defense. Opens at minute 15.
İki ittifak 60 dakika savaşır. Her lejyonda 30 savaşçı ve 10 yedek olur.|Two alliances fight for 60 minutes. Each legion has 30 fighters and 10 substitutes.
Binayı ilk alan tek seferlik puan kazanır, elde tuttukça her dakika puan gelir.|First capture gives one-time points; holding gives points every minute.
15. dakikada Dökümhane, Mühimmat Deposu ve Paralı Asker Kampı açılır.|Foundry, Munitions Depot and Mercenary Camp open at minute 15.
30. dakikadan sonra haritada rastgele silah atölyeleri çıkar, ek puan verir.|After minute 30 random weapon workshops appear for extra points.
Üç ittifak 60 dakika savaşır, en çok puanı toplayan kazanır.|Three alliances fight for 60 minutes, most points wins.
1. aşama (17 dk): geçişleri ve yakın binaları alın.|Phase 1 (17 min): take the crossings and nearby buildings.
2. aşama (20 dk): Hisarlar açılır.|Phase 2 (20 min): Fortresses open.
3. aşama (20 dk): ortadaki Donmuş Kale açılır.|Phase 3 (20 min): the Frozen Citadel opens in the center.
Takım görevleri forum ve rehberlerdeki yaygın yönteme göre hazırlanmıştır; değiştirebilirsiniz.|Team tasks follow a common method from guides; you can change them.
Ralli|Rally
SOL TAKIM|LEFT TEAM
ORTA TAKIM|MIDDLE TEAM
SAĞ TAKIM|RIGHT TEAM
Soldaki 2 havaalanını al ve tut|Take and hold the 2 airports on the left
Sağdaki 2 havaalanını al ve tut|Take and hold the 2 airports on the right
Sol yoldan düşman hisarına baskı yap|Push the enemy fortress from the left
Sağ yoldan düşman hisarına baskı yap|Push the enemy fortress from the right
Geçitleri tut, düşmanın kaleye yardımını kes|Hold the crossings, cut enemy help to the Citadel
Ortadaki 2 havaalanını ve harabeleri al|Take the 2 middle airports and the ruins
Kendi hisarımızı al ve koru|Take and defend our own fortress
Donmuş Kale’ye saldır|Attack the Frozen Citadel
Güneş Kalesi|Sunfire Castle
Eyaletin kalesi için savaş. Kale ve dört taret için görev dağılımı.|Fight for the state castle. Roles for the castle and four turrets.
Kaleyi tutan ittifak eyaleti yönetir.|The alliance holding the castle rules the state.
Taretler kaledekilere hasar verir.|Turrets damage the castle garrison.
SvS Kale Savaşı|SvS Castle Battle
Güneş Kalesi ve dört taret için görev dağılımı.|Roles for Sunfire Castle and the four turrets.
Her ralli için bir lider ve katılacaklar belirlenir.|Each rally gets a leader and joiners.
Lider ralli açar, gruptakiler katılır.|The leader starts the rally, the group joins.
Kimin kime takviye göndereceğini gruplara ayırın.|Group who reinforces whom.
Üç koridora oyuncu dağıtın.|Split players into three lanes.
Grup A|Group A
Grup B|Group B
Grup C|Group C
Sol koridor|Left lane
Orta koridor|Middle lane
Sağ koridor|Right lane
Dökümhane|Foundry
Dökümhane Savaşı|Foundry Battle
Kanyon Çatışması|Canyon Clash
Güneş Kalesi Savaşı|Sunfire Castle Battle
Ayı Avı|Bear Hunt
Çılgın Joe|Crazy Joe
İttifak Şampiyonası|Alliance Championship
İttifak Seferberliği|Alliance Mobilization
İttifak Kapışması|Alliance Showdown
SvS Eyalet Gücü|SvS State of Power
Buz Alanı Kralı|King of Icefield
Şefler Salonu|Hall of Chiefs
Silah Arkadaşları|Brothers in Arms
Kahramanlar Salonu|Hall of Heroes
Şans Çarkı|Lucky Wheel
Subay Projesi|Officer Project
Yakındaki Canavarlar|Defeat Nearby Beasts
Balık Turnuvası|Fishing Tournament
R4/R5 başlatır, yaklaşık 2 günde bir|Started by R4/R5, about every 2 days
2 haftada bir|Every 2 weeks
4 haftada bir; savaş cumartesi|Every 4 weeks; battle on Saturday
4 haftada bir; hazırlık pazartesi başlar|Every 4 weeks; preparation starts Monday
SvS, Buz Alanı Kralı veya Şefler Salonu haftasında salı ve perşembe|Tuesday and Thursday of SvS, King of Icefield or Hall of Chiefs weeks
Her hafta, pazartesi başlar|Weekly, starts Monday
Ayda 1-2 kez, pazartesi başlar|1-2 times a month, starts Monday
4 haftada bir, SvS haftasından sonra|Every 4 weeks, after SvS week
Ayda bir, pazartesi başlar|Monthly, starts Monday
Ayda bir, cuma başlar|Monthly, starts Friday
2 haftada bir, pazardan salıya|Every 2 weeks, Sunday to Tuesday
2 haftada bir, salıdan perşembeye|Every 2 weeks, Tuesday to Thursday
Ayda bir|Monthly
30 dakika|30 minutes
60 dakika|60 minutes
40 dakika|40 minutes
5 saat|5 hours
7 gün|7 days
6 gün|6 days
6-7 gün|6-7 days
2 gün|2 days
3 gün|3 days
5 gün hazırlık, sonra savaş|5 days of preparation, then battle
İttifakça kurulan tuzağa gelen ayıya toplu saldırılır. Verdiğin hasar arttıkça ödül artar.|The alliance attacks the bear at its trap. More damage, more rewards.
Ralli penceresini açık tut, hızlı katıl.|Keep the rally window open and join fast.
Savaş alanındaki binaları ele geçirip puan toplanır.|Capture buildings on the battlefield to score.
Saldırı altındaki arkadaşlarına takviye gönder.|Reinforce allies under attack.
Üç ittifak karşılaşır; binaları tutup en çok puanı toplayan kazanır.|Three alliances meet; hold buildings and score the most.
Yakıtını takip et, yoldaşlarını kontrol ederek ilerle.|Watch your fuel and move with your allies.
Eyaletin kalesi için ittifaklar savaşır.|Alliances fight for the state castle.
Taretlerin hasarına karşı yeterli piyade bulundur.|Keep enough infantry against turret damage.
Eyaletler eşleşir; hazırlık günlerinden sonra eyaletler arası savaş yapılır.|States are matched; after preparation days they battle.
Portal açıldığında oyunda değilsen kalkan kullan.|Use a shield if you are offline when the portal opens.
20 dalga saldırı gelir. Birbirinize takviye göndererek puan kazanırsınız; kalkan işe yaramaz.|20 waves attack. Reinforce each other to score; shields do not work.
Askerlerini çevrimiçi ittifak üyelerine gönder; önce piyade.|Send troops to online members; infantry first.
Altı ittifak beş tur boyunca karşılaşır.|Six alliances compete over five rounds.
Kayıt olmadan önce güçlendirmelerini aç.|Turn on your buffs before registering.
Görevler yapıp puan toplarsın; puanlar ittifak sıralamasına eklenir.|Do tasks for points; they count for the alliance ranking.
Puan veren görevleri boş bırakma.|Do not skip tasks that give points.
Benzer güçte bir ittifaka karşı altı gün süren görev yarışı.|Six-day task race against a similar alliance.
Kaynak ve hızlandırmaları görev günlerine sakla.|Save resources and speedups for task days.
Eyaletler yarışır; günlük görevlerle madalya toplanır.|States compete; earn medals with daily tasks.
Her günün puan listesi farklıdır, o güne uygun harca.|Each day scores differently; spend to match the day.
Eyaletindeki şeflerle günlük puan yarışı.|Daily point race with chiefs in your state.
Kaynaklarını etkinliğe kadar biriktir.|Save resources until the event.
Puan yalnızca asker öldürmek veya kaybetmekten gelir; çok tehlikeli bir etkinliktir.|Points come only from killing or losing troops; a very dangerous event.
Katılmayacaksan toplamaya çıkma, kalkan aç.|If you skip it, do not gather; use a shield.
Cesaret nişanlarıyla kahraman parçası alınan mağaza etkinliği.|Shop event: buy hero shards with valor badges.
Harcamadan önce kahramana kaç parça gerektiğine bak.|Check how many shards you need before spending.
Çark çevirip güncel nesil kahraman parçası kazanılır.|Spin the wheel for current generation hero shards.
Belli çevirme sayılarında ek parça verilir.|Extra shards at certain spin counts.
Asker veya kahraman faaliyetleriyle puan toplanan sıralama etkinliği.|Ranking event scored by troop or hero actions.
Hedef puanlara ulaşınca ödülleri al.|Claim rewards when you reach the targets.
Haritada canavar veya Kutup Dehşeti avlayarak puan kazanılır.|Score by hunting beasts or Polar Terrors.
Avlarken Gina kahramanını kullan, dayanıklılık azalır.|Use hero Gina when hunting to save stamina.
Mevsim sularında balık, dalgıç ve sandık avlanır.|Catch fish, divers and chests in seasonal waters.
Önce misina ve oltayı yükselt.|Upgrade the line and rod first.
Şef ekipmanı|Chief Gear
Şef tılsımı|Chief Charms
Şef|Chief
Asker eğitimi|Troop Training
Bina yükseltme|Building Upgrade
Etkinlik puanı|Event Points
Kahramanlar|Heroes
Şehir ve asker|City and troops
Malzeme, güç ve puan hesabı|Materials, power and points
18 tılsım için malzeme hesabı|Materials for 18 charms
Kaynak, süre ve yükseltme|Resources, time and promotion
Seviye aralığı için maliyet|Cost for a level range
SvS, KOI ve diğerleri|SvS, KoI and more
Nesil ve sınıfa göre tablo|Table by generation and class
Hepsine birden uygula|Apply to all
Şu an|Current
Hedef|Target
Yok|None
Piyade|Infantry
Mızraklı|Lancer
Nişancı|Marksman
Mont|Coat
Pantolon|Pants
Şapka|Cap
Saat|Watch
Yüzük|Ring
Silah|Weapon
Sonuç|Result
Güç artışı|Power gain
Ekipman puanı artışı|Gear score gain
Tılsım puanı artışı|Charm score gain
Malzeme|Material
Gereken|Needed
Elimde|I have
Eksik|Missing
Sert Alaşım|Hardened Alloy
Cila Solüsyonu|Polishing Solution
Tasarım Planı|Design Plans
Ay Kehribarı|Lunar Amber
Tılsım Rehberi|Charm Guide
Tılsım Tasarımı|Charm Design
Tılsım Sırrı|Jewel Secrets
Sıfırla|Reset
Sonucu gör ↓|See result ↓
Asker|Troops
Sınıf|Class
Elindeki asker seviyesi|Your troop level
Yok (sıfırdan eğit)|None (train new)
Hedef seviye|Target level
Asker sayısı|Number of troops
Eğitim hızı bonusu (%)|Training speed bonus (%)
Elimdeki eğitim hızlandırması (dakika)|Your training speedups (minutes)
Eğitim süresi|Training time
Eksik hızlandırma|Missing speedups
Et|Meat
Odun|Wood
Kömür|Coal
Demir|Iron
Bina|Building
Ocak|Furnace
Elçilik|Embassy
Araştırma Merkezi|Research Center
Komuta Merkezi|Command Center
Piyade Kampı|Infantry Camp
Nişancı Kampı|Marksman Camp
Mızraklı Kampı|Lancer Camp
Savaş Akademisi|War Academy
Revir|Infirmary
Depo|Storehouse
Barikat|Barricade
Avcı Kulübesi|Hunter's Hut
Bıçkıhane|Sawmill
Kömür Madeni|Coal Mine
Demir Madeni|Iron Mine
Klinik|Clinic
Aşevi|Cookhouse
Barınak|Shelter
Fırın|Furnace
Şu anki seviye|Current level
İnşaat hızı bonusunuz (%)|Your construction speed bonus (%)
Ateş Kristali|Fire Crystal
Rafine Ateş Kristali|Refined Fire Crystal
Etkinlik|Event
Fazla Mesai|Working Overtime
Güçlenme|Power Boost
Güvenilir Şef|Trustworthy Chief
Kahraman Geliştirme|Hero Development
Savaş Hazırlığı|Preparation
Silah Başına|Call to Arms
Silahlanma Yarışı|Armament Competition
Tundra Oyunları|Tundra Games
Yeni Teknoloji|New Technology
Yeni Teknoloji (2)|New Technology (2)
Şehir İnşaatı|City Construction
Temel Beceriler|Basic Skills
Savaş Eğitimi|Combat Training
1 Ateş Kristali kullan (bina)|Use 1 Fire Crystal (building)
1 Ateş Kristali parçası kullan (araştırma)|Use 1 Fire Crystal Shard (research)
1 Rafine Ateş Kristali kullan (bina)|Use 1 Refined Fire Crystal (building)
İnşaat hızlandırması kullan (1 dk)|Use construction speedup (1 min)
Araştırma hızlandırması kullan (1 dk)|Use research speedup (1 min)
Eğitim hızlandırması kullan (1 dk)|Use training speedup (1 min)
Şef tılsımı azami puanı +1|Chief charm max score +1
kaç kez|how many
Gün|Day
Tüm sınıflar|All classes
Tüm nesiller|All generations
Başlangıç|Starter
Kahraman|Hero
Nesil|Generation
Sefer saldırı / savunma|Expedition attack / defense
toplam güç|total power
oyuncu|players
En güçlü oyuncular|Strongest players
Sıradaki etkinlik|Next event
Yaklaşan etkinlik yok|No upcoming event
`;
const S = new Map((SOZLUK.trim() + '\n' + (window.CEVIRI_EK || '').trim()).split('\n').map(x => x.split('|')).filter(x => x.length === 2));
const SEVIYE = {'Sıradan': 'Uncommon', 'Nadir': 'Rare', 'Epik': 'Epic', 'Efsanevi': 'Mythic', 'Destansı': 'Legendary'};
const P = [
  [/^(\d)\. Tuzağın saati \(UTC\)$/, m => `Trap ${m[1]} time (UTC)`], [/^(\d)\. Tuzağa görünecek mesaj$/, m => `Message shown to Trap ${m[1]}`], [/^(\d)\. Tuzağın saatini seçin\.$/, m => `Pick the time for Trap ${m[1]}.`], [/^(\d+)\. [Tt]uzak(.*)$/, m => `Trap ${m[1]}${m[2]}`], [/^(.*) (\d)\. Tuzak$/, m => `${c(m[1])} Trap ${m[2]}`],
  [/^(\d)\. Lejyonun saati \(UTC\)$/, m => `Legion ${m[1]} time (UTC)`], [/^(\d)\. Lejyona görünecek mesaj$/, m => `Message shown to Legion ${m[1]}`], [/^(\d)\. Lejyonun saatini seçin\.$/, m => `Pick the time for Legion ${m[1]}.`], [/^(.*) (\d)\. Lejyon$/, m => `${c(m[1])} Legion ${m[2]}`],
  [/^(\d+) açık · (\d+) kişilik$/, m => `${m[1]} open · ${m[2]} places`],
  [/^(\d+) seçili · (\d+) kayıtlı$/, m => `${m[1]} selected · ${m[2]} saved`],
  [/^(\d+) kayıtlı oyuncu$/, m => `${m[1]} saved players`],
  [/^15\. dk$/, () => 'min 15'],
  [/^(.*) kişi (azalt|artır)$/, m => `${m[2] === 'azalt' ? 'Fewer' : 'More'} players: ${c(m[1])}`],
  [/^Yedekler: (.*)$/, m => `Substitutes: ${m[1]}`], [/^Bekleyenler: (.*)$/, m => `Waiting: ${m[1]}`],
  [/^İstenen: (\d+) kişi · Listede: (\d+) oyuncu$/, m => `Wanted: ${m[1]} · In list: ${m[2]} players`],
  [/^Bu lejyonda (\d+) oyuncu seçili\. Kayıtlı toplam: (\d+)$/, m => `${m[1]} players selected for this legion. Saved in total: ${m[2]}`],
  [/^(\d+)\. lejyonda$/, m => `in legion ${m[1]}`],
  [/^📋 (\d+)\. mesajı kopyala$/, m => `📋 Copy message ${m[1]}`],
  [/^Oyun sohbetine sığması için (\d+) mesaja bölündü\. Sırayla kopyalayıp yapıştırın\.$/, m => `Split into ${m[1]} messages to fit game chat. Copy and paste them in order.`],
  [/^2\. (\d+)\. lejyonun oyuncuları$/, m => `2. Players of legion ${m[1]}`],
  [/^Listedeki oyuncular: (\d+)$/, m => `Players in the list: ${m[1]}`],
  [/^(\d+) kişi$/, m => `${m[1]} players`],
  [/^(\d+) geliyor · (\d+) gelemiyor$/, m => `${m[1]} coming · ${m[2]} can't come`],
  [/^🙋 Katılım yanıtları: (\d+) geliyor · (\d+) gelemiyor$/, m => `🙋 RSVP: ${m[1]} coming · ${m[2]} can't come`],
  [/^Geliyor: (.*)$/s, m => 'Coming: ' + m[1]],
  [/^Gelemiyor: (.*)$/s, m => "Can't come: " + m[1]],
  [/^Listede bulunamayan: (.*)$/, m => 'Not on the list: ' + m[1]],
  [/^✓ (.*): (Geliyorum|Gelemiyorum)$/, m => `✓ ${m[1]}: ${m[2] === 'Geliyorum' ? "I'm coming" : "I can't come"}`],
  [/^(Sıradan|Nadir|Epik|Efsanevi|Destansı)(?=\s|$)(.*)$/, m => SEVIYE[m[1]] + m[2].replace(/(\d+)\. adım/, 'step $1')],
  [/^▶ (.*?): (.*)$/, m => `▶ ${c(m[1])}: ${m[2]}`],
  [/^(\d+)\. aşama: (.*?)\.? (\d+)\. aşama: (.*?)\.? (\d+)\. aşama: (.*?)\.?$/, m => `Phase 1: ${c(m[2])}. Phase 2: ${c(m[4])}. Phase 3: ${c(m[6])}.`],
  [/^(\d+)\. aşama: (.*)$/, m => `Phase ${m[1]}: ${c(m[2])}`],
  [/^(\d+)\. bölüm: (.*)$/, m => `Part ${m[1]}: ${c(m[2])}`],
  [/^Seviye (\d+)(?: · (\d+)\. adım)?$/, m => `Level ${m[1]}${m[2] ? ' · step ' + m[2] : ''}`],
  [/^(\d+)\. tılsım$/, m => `Charm ${m[1]}`],
  [/^(\d+)\. nesil$/, m => `Gen ${m[1]}`],
  [/^(\d+)\. Lejyon(.*)$/, m => `Legion ${m[1]}${m[2]}`],
  [/^Lejyon (\d+)$/, m => `Legion ${m[1]}`],
  [/^Tesis (\d+)$/, m => `Facility ${m[1]}`], [/^Taret (\d+)$/, m => `Turret ${m[1]}`], [/^Ralli (\d+)$/, m => `Rally ${m[1]}`], [/^Onarım (\d+)$/, m => `Repair ${m[1]}`],
  [/^(\d+)\. mesajı kopyala$/, m => `Copy message ${m[1]}`],
  [/^(\d+) yerleşti · (\d+) yedek · (\d+) bekliyor$/, m => `${m[1]} assigned · ${m[2]} substitutes · ${m[3]} waiting`],
  [/^(\d+) (bina|takım) · (?:(\d+) oyuncu yerleşti|oyuncu yerleşmedi)$/, m => `${m[1]} ${m[2] === 'bina' ? 'buildings' : 'teams'} · ${m[3] ? m[3] + ' players assigned' : 'no players yet'}`],
  [/^(Bekleyenler|Yedekler|Çıkar|Yedeğe al) \((\d+)\)$/, m => `${{Bekleyenler: 'Waiting', Yedekler: 'Substitutes', 'Çıkar': 'Remove', 'Yedeğe al': 'To substitutes'}[m[1]]} (${m[2]})`],
  [/^(\d+) \/ (\d+) kişi$/, m => `${m[1]} / ${m[2]} players`],
  [/^Oyuncular: (\d+) \(katılan (\d+)\)$/, m => `Players: ${m[1]} (joining ${m[2]})`],
  [/^(\d+) oyuncu eklendi(?:, (\d+) güç güncellendi)?\.$/, m => `${m[1]} players added${m[2] ? `, ${m[2]} power updated` : ''}.`],
  [/^(\d+) oyuncu yerleşti(?:, (\d+) kişi açıkta kaldı)?\.$/, m => `${m[1]} players assigned${m[2] ? `, ${m[2]} left out` : ''}.`],
  [/^Resim okunuyor (\S+)\. İlk seferde biraz sürer, sayfayı kapatmayın\.\.\.$/, m => `Reading image ${m[1]}. The first time takes a while, keep this page open...`],
  [/^(\d+) oyuncu okundu\. Turuncu çerçeveli isimleri kontrol edin\.$/, m => `${m[1]} players read. Check the names with an orange border.`],
  [/^İsmi yazın$/, () => `Type the name`],
  [/^(.*) için kişi sayısı$/, m => `Number of players for ${c(m[1])}`],
  [/^(.*) görevleri, her satır bir aşama$/, m => `Tasks of ${c(m[1])}, one phase per line`],
  [/^(.*) silinsin mi\? İçindeki oyuncular bekleyenlere döner\.$/, m => `Delete ${c(m[1])}? Its players go back to waiting.`],
  [/^(.*) silinsin mi\?$/, m => `Delete ${m[1]}?`],
  [/^(.*) aç\/kapat$/, m => `Open/close ${c(m[1])}`],
  [/^(.*): binalar ve bonuslar$/, m => `${c(m[1])}: buildings and bonuses`],
  [/^(Veriler|Kayıt) okunamadı \((.*)\)\.$/, m => `Could not read data (${m[2]}).`],
  [/^İşlem yapılamadı \((.*)\)\.$/, m => `Action failed (${c(m[1])}).`],
  [/^Yedek: (.*)$/, m => `Substitutes: ${m[1]}`],
  [/^Süre: (\d+) gün (\d+) saat (\d+) dakika$/, m => `Time: ${m[1]} d ${m[2]} h ${m[3]} min`],
  [/^Süre: (.*)$/, m => `Duration: ${c(m[1])}`],
  [/^İpucu: (.*)$/, m => `Tip: ${c(m[1])}`],
  [/^Hedef seviye için gereken: (.*)$/, m => `Required for target level: ${c(m[1])}`],
  [/^Ocak (.*)$/, m => `Furnace ${m[1]}`],
  [/^(Odun|Kömür|Demir|Et|Ateş Kristali|Rafine Ateş Kristali|Toplam): (.*)$/, m => `${m[1] === 'Toplam' ? 'Total' : c(m[1])}: ${m[2].replace(/puan/, 'points')}`],
  [/^([\d.,]+) puan$/, m => `${m[1]} points`],
  [/^([\d.,]+) dk$/, m => `${m[1]} min`],
  [/^örn\. (.*)$/, m => `e.g. ${m[1]}`],
  [/^(.*) elimde$/, m => `I have: ${c(m[1])}`],
  [/^Yayında olan plan: (\d+)$/, m => `Published plans: ${m[1]}`],
  [/^(.*) · Görevini gör →$/, m => `${m[1]} · See your task →`],
  [/^(.*?): (RALLİ LİDERİ, )?(.*) \(([^()]*?) · ([^()]*?)(?:, (\d+)\. lejyon)?\)$/, m => `${m[1]}: ${m[2] ? 'RALLY LEADER, ' : ''}${c(m[3])} (${m[4]} · ${c(m[5])}${m[6] ? ', legion ' + m[6] : ''})`],
  [/^(.*?) (\d)\. seviye$/, m => `${c(m[1])} level ${m[2]}`], [/^(\d)\. seviye tesisler$/, m => `Level ${m[1]} facilities`], [/^(.*) \+%(\d+)$/, m => `${c(m[1])} +${m[2]}%`], [/^\+%(\d+)$/, m => `+${m[1]}%`],
  [/^(\d)\. Lejyon: (.*)$/, m => `Legion ${m[1]}: ${c(m[2])}`],
  [/^(.*?) - (\d+)\. Lejyon(.*)$/, m => `${c(m[1])} - Legion ${m[2]}${m[3]}`],
  [/^(.*?) (\d{4}-\d\d-\d\d \d\d:\d\d UTC)$/, m => `${c(m[1])} ${m[2]}`],
  [/^(.*?) · (.*)$/, m => `${c(m[1])} · ${c(m[2])}`],
  [/^(.*) \(UTC (.*)\)$/, m => `${c(m[1])} (UTC ${m[2]})`]
];
P.unshift(...(window.CEVIRI_DESEN?.(s => c(s)) || []));
/* Tek satırlık bir yazıyı çevirir; bilmediğini olduğu gibi bırakır */
function c(s) {
  const t = s.trim(); if (!t) return s;
  let r = S.get(t);
  if (r === undefined) for (const [re, f] of P) { const m = t.match(re); if (m) { r = f(m); break; } }
  return r === undefined ? s : s.replace(t, () => r);
}
window.cevirMetin = m => String(m || '').split('\n').map(c).join('\n');
let dil = 'tr';
const cevir = s => dil === 'tr' || !s ? s : String(s).split('\n').map(c).join('\n');
const canliMetin = n => { try { return (window.CANLI || parent.CANLI)?.metin(n, n.__tr) ?? null; } catch { return null; } };   // kurucunun değiştirdiği yazılar
function metin(n) {
  if (/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode?.nodeName) || n.parentNode?.classList?.contains('hammetin')) return;   // sohbet mesajları olduğu gibi kalır
  if (n.nodeValue !== n.__cv) n.__tr = n.nodeValue;   // yeni yazı geldi: aslını sakla
  const y = canliMetin(n) ?? cevir(n.__tr); n.__cv = y; if (n.nodeValue !== y) n.nodeValue = y;
}
function nitelik(e) {
  for (const a of ['placeholder', 'title', 'aria-label']) {
    const v = e.getAttribute?.(a); if (v == null) continue;
    const k = e.__n ||= {}; if (!k[a] || k[a].cv !== v) k[a] = {tr: v};
    const y = cevir(k[a].tr); k[a].cv = y; if (v !== y) e.setAttribute(a, y);
  }
}
function tara(kok) {
  if (kok.nodeType === 3) return metin(kok);
  if (kok.nodeType !== 1) return;
  nitelik(kok); for (const e of kok.querySelectorAll('[placeholder],[title],[aria-label]')) nitelik(e);
  const w = kok.ownerDocument.createTreeWalker(kok, 4); let n; while ((n = w.nextNode())) metin(n);
}
const belgeler = new Set();
function izle(doc) {
  if (!doc?.body || doc.__ceviri || doc.defaultView?.CEVIRI && doc !== document) return;
  doc.__ceviri = true; belgeler.add(doc);
  const win = doc.defaultView;
  for (const ad of ['confirm', 'prompt', 'alert']) { const asil = win[ad]; win[ad] = (m, ...x) => asil.call(win, cevir(m), ...x); }
  new win.MutationObserver(l => { for (const m of l) { if (m.type === 'childList') m.addedNodes.forEach(tara); else if (m.type === 'attributes') nitelik(m.target); else metin(m.target); } })
    .observe(doc.body, {childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'title', 'aria-label']});
  tara(doc.body);
}
function ayarla(yeni) {
  dil = yeni === 'tr' ? 'tr' : 'en';
  if (!document.getElementById('dil')) document.documentElement.lang = dil;   // tarayıcı çevirisi dili doğru görsün
  for (const d of belgeler) if (d.defaultView) tara(d.body);
  for (const f of document.querySelectorAll('iframe')) try { const w = f.contentWindow; if (w.CEVIRI && w.CEVIRI.dil !== dil) w.CEVIRI.ayarla(dil); } catch {}
}
window.CEVIRI = {cevir, ayarla, en: s => s ? String(s).split('\n').map(c).join('\n') : s, get dil() { return dil; }};
const kayitli = () => { try { return JSON.parse(localStorage.getItem('portal_dil')); } catch {} };
const ilk = () => kayitli() || 'tr';
function basla() {
  dil = ilk() === 'tr' ? 'tr' : 'en'; if (!document.getElementById('dil')) document.documentElement.lang = dil; izle(document);
  addEventListener('storage', e => { if (e.key === 'portal_dil') ayarla(ilk()); });
  // ana sayfa: dil seçimini ve içindeki hesaplayıcı pencerelerini takip et
  if (document.getElementById('dil')) {
    new MutationObserver(() => ayarla(document.documentElement.lang)).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
    document.addEventListener('load', e => { if (e.target.tagName === 'IFRAME') { try { const d = e.target.contentDocument; izle(d); if (d) tara(d.body); } catch {} } }, true);
  }
}
document.readyState === 'loading' ? addEventListener('DOMContentLoaded', basla) : basla();
})();
