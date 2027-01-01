// Turkish (tr). Same keys and placeholders as English; a string missing
// here falls back to English (`npm run i18n:missing` lists them).

import { tr } from "date-fns/locale/tr";
import type { MessageKey } from "../en";
import type { LocaleCatalogue } from "../index";

const messages: Partial<Record<MessageKey, string>> = {
    // Media preview configuration (MSC4278).
    "messagesMediaSettings.mediaPreviews": "Medya önizlemelerini göster",
    "messagesMediaSettings.mediaPreviewsDescription":
        "Mesajlarda resimleri, videoları ve bağlantı önizlemelerini göster.",
    "messagesMediaSettings.mediaPreviewsAlways": "Her zaman",
    "messagesMediaSettings.mediaPreviewsPrivate": "Yalnızca özel odalarda",
    "messagesMediaSettings.mediaPreviewsNever": "Hiçbir zaman",
    "messagesMediaSettings.inviteAvatars": "Davetlerde avatarları göster",
    "messagesMediaSettings.inviteAvatarsDescription":
        "Davet edildiğin bir odanın avatarını göster.",
    "settingsSearch.mediaPreviews": "Medya önizlemelerini göster",
    "settingsSearch.inviteAvatars": "Davetlerde avatarları göster",
    "roomSettings.mediaPreviews": "Medya önizlemeleri",
    "roomSettings.mediaPreviewsDefault": "Varsayılanı kullan ({label})",
    "mediaPreview.saveFailed": "Medya önizleme ayarı kaydedilemedi",
    "mediaPreview.hidden": "Medya gizlendi",
    "mediaPreview.show": "Medyayı göster",
    "mediaPreview.hiddenInvite": "Davet avatarı gizlendi",
    // Scheduled send (stores/scheduledMessages, matrix/client)
    "scheduledMessages.cannotEncrypt":
        "Bu mesaj zamanlanmak üzere şifrelenemedi.",
    "scheduledMessages.tooFarAheadDays":
        "Bu sunucunun izin verdiğinden daha ileri bir zaman. Sınır {days} gün.",
    "scheduledMessages.tooFarAhead":
        "Bu sunucunun izin verdiğinden daha ileri bir zaman.",
    "composerActionsMenu.scheduleMessage": "Mesajı zamanla",
    "schedulePicker.title": "Mesajı zamanla",
    "schedulePicker.inOneHour": "Bir saat içinde",
    "schedulePicker.thisEvening": "Bu akşam",
    "schedulePicker.tomorrowMorning": "Yarın sabah",
    "schedulePicker.mondayMorning": "Pazartesi sabahı",
    "schedulePicker.customTime": "Bir tarih ve saat seç",
    "schedulePicker.setTime": "Saati ayarla",
    "messageInput.scheduledFor": "{when} için zamanlandı",
    "messageInput.cancelSchedule": "Zamanlamayı iptal et",
    "messageInput.scheduleSend": "Mesajı zamanla",
    "messageInput.cannotScheduleAttachments":
        "Zamanlanmış mesajlarda ek dosya olamaz. Şimdi gönder veya metni zamanlamak için ekleri kaldır.",
    "messageInput.roomNotLoadedYet":
        "Bu oda henüz yüklenmedi. Yüklenene kadar yalnızca düz metin gönderilebilir.",
    "messageInput.messageScheduled": "Mesaj {when} için zamanlandı",
    "messageInput.failedToSchedule": "Mesaj zamanlanamadı",
    "scheduledMessages.count":
        "{count, plural, one {# zamanlanmış mesaj} other {# zamanlanmış mesaj}}",
    "scheduledMessages.encryptedPreview": "Şifreli mesaj",
    "scheduledMessages.sendNow": "Şimdi gönder",
    "scheduledMessages.cancel": "İptal",
    "scheduledMessages.confirmCancel": "İptali doğrula",
    "scheduledMessages.actionFailed": "Zamanlanmış mesaj güncellenemedi",
    // Shared
    "common.turnOffCamera": "Kamerayı kapat",
    "common.turnOnCamera": "Kamerayı aç",
    "common.stopSharing": "Paylaşımı durdur",
    "common.changeShareSource": "Paylaştığın şeyi değiştir",
    "common.screenShareOptions": "Ekran paylaşımı seçenekleri",
    "common.shareYourScreen": "Ekranını paylaş",
    "fileShare.shareAFile": "Bir dosya paylaş",
    "fileShare.controls": "Dosya paylaşımı kontrolleri",
    "fileShare.play": "Oynat",
    "fileShare.pause": "Duraklat",
    "fileShare.seek": "Ara",
    "fileShare.localVolume": "Senin ses seviyen (aramaya gönderilmez)",
    "fileShare.cannotPlay": "Bu dosya oynatılamadı, bu yüzden paylaşılmadı.",
    "common.joining": "Katılınıyor…",
    "common.join": "Katıl",
    "common.closeDialog": "Kutucuğu kapat",
    "common.settings": "Ayarlar",
    "common.searchResults": "Arama sonuçları",
    "common.default": "Varsayılan",
    "common.mute": "Sessiz",
    "common.saving": "Kaydediliyor...",
    "common.unblock": "Engeli kaldır",
    "common.block": "Engelle",
    "common.closeMenu": "Menüyü kapat",
    "common.openRoomList": "Oda listesini aç",
    "common.uploading": "Yükleniyor…",
    "common.uploadImage": "Resim yükle",
    "common.emoji": "Emoji",
    "common.decline": "Reddet",
    "common.invitePeople": "İnsanları davet et",
    "common.close": "Kapat",
    "common.cancel": "İptal",
    "common.loading": "Yükleniyor...",
    "common.loadMore": "Daha fazla yükle",
    "common.notifications": "Bildirimler",
    "common.save": "Kaydet",
    "common.rename": "Yeniden adlandır",
    "common.nameTaken": "Bu ad bu pakette zaten kullanılıyor.",
    "common.renameFailed": "Yeniden adlandırılamadı.",
    "common.topic": "Konu",
    "common.videoRoom": "Görüntülü sohbet odası",
    "common.reasonOptional": "Neden (İsteğe bağlı)",
    "common.actions": "Eylemler",
    "common.copy": "Kopyala",
    "common.remove": "Kaldır",
    "common.add": "Ekle",
    "common.starting": "Başlatılıyor…",
    "common.verify": "Doğrula",
    "common.removeFromFavourites": "Favorilerden kaldır",
    "common.addToFavourites": "Favorilere ekle",
    "common.stickers": "Çıkartmalar",
    "common.retry": "Yeniden Dene",
    "common.delete": "Sil",
    "common.checking": "Kontrol ediliyor…",
    "common.gifs": "GIF'ler",
    "common.dragOrUseArrowKeysTo":
        "Boyutlandırmak için sürükle veya ok tuşlarını kullan",
    "common.resizePicker": "Seçiciyi boyutlandır",
    "common.noResults": "Sonuç bulunamadı",
    "common.memberCount": "{count, plural, one {# üye} other {# üye}}",
    "common.replyCount": "{count, plural, one {# yanıt} other {# yanıt}}",
    // src/lib/components/settings/AboutSettings.svelte
    "aboutSettings.automaticUpdates": "Otomatik güncellemeler",
    "aboutSettings.updateOnMetered": "Tarifeli ağlarda güncelle",
    "aboutSettings.updateOnMeteredHint":
        "Güncellemeleri mobil veri ve diğer tarifeli bağlantılarda da otomatik indir. Kapalıyken bunun yerine bir İndir düğmesi görürsün.",
    "aboutSettings.version": "Versiyon",
    "aboutSettings.currentVersionV": "Geçerli sürüm v{APP_VERSION}",
    "aboutSettings.checkForUpdates": "Güncellemeleri denetle",
    "aboutSettings.updateAvailable": "Güncelleme var",
    "aboutSettings.reloading": "Yeniden yükleniyor…",
    "aboutSettings.update": "Güncelleştir",
    "aboutSettings.reloadToUpdate": "Güncellemek için yeniden yükle",
    "aboutSettings.youReOnTheLatestVersion": "En son sürümü kullanıyorsun.",
    "aboutSettings.installApp": "Uygulamayı yükle",
    "aboutSettings.installAppDesc":
        "Tam ekran uygulama deneyimi için Quark'ı ana ekranına veya dock'a ekle.",
    "aboutSettings.installIosHint":
        "Paylaş'a dokun, sonra Ana Ekrana Ekle'ye dokun.",
    "aboutSettings.install": "Yükle",
    "aboutSettings.credits": "Katkıda Bulunanlar",
    "aboutSettings.troubleshooting": "Sorun giderme",
    "aboutSettings.clearCacheAndResync": "Önbelleği temizle ve yeniden eşitle",
    "aboutSettings.reDownloadsYourRoomsFromThe":
        "Odalarını sunucudan yeniden indirir. Eksik veya takılmış odaları düzeltir. Oturumun açık kalır.",
    "aboutSettings.resyncing": "Yeniden eşitleniyor…",
    "aboutSettings.clearCache": "Önbelleği temizle",
    "aboutSettings.updateCheckFailed": "Güncelleme denetimi başarısız",
    "aboutSettings.downloadFailed": "İndirme başarısız oldu",
    "aboutSettings.installFailed": "Yükleme başarısız",
    "aboutSettings.failedToCheckForUpdates": "Güncellemeler denetlenemedi.",
    "aboutSettings.sourceCodeOnGitHub": "GitHub'da kaynak kodu",
    "links.website": "Web sitesi",
    "links.github": "GitHub",
    "links.downloadApps": "Uygulamaları indir",
    // src/lib/components/settings/AccountSettings.svelte
    "accountSettings.profile": "Profil",
    "accountSettings.yourAvatar": "Avatarın",
    "accountSettings.changeAvatar": "Avatarı değiştir",
    "accountSettings.yourDisplayName": "Ekran adınız",
    "accountSettings.saved": "Kaydedildi",
    "accountSettings.account": "Hesap",
    "accountSettings.userId": "Kullanıcı kimliği",
    "accountSettings.homeserver": "Ana sunucu",
    "accountSettings.connection": "Bağlantı",
    "accountSettings.presence": "Mevcudiyet",
    "accountSettings.password": "Şifre",
    "accountSettings.currentPassword": "Mevcut Şifre",
    "accountSettings.newPassword": "Yeni Şifre",
    "accountSettings.confirmNewPassword": "Yeni şifreyi onayla",
    "accountSettings.signOutAllOtherSessions": "Diğer tüm oturumlardan çık",
    "accountSettings.changing": "Değiştiriliyor…",
    "accountSettings.changePassword": "Şifre Değiştir",
    "accountSettings.passwordChanged": "Şifre değiştirildi.",
    "accountSettings.passwordChangedRecoveryNotUpdated":
        "Şifre değiştirildi, ancak kurtarma hâlâ eski şifrenle korunuyor.",
    "accountSettings.thisServerDoesNotAllowChanging":
        "Bu sunucu bu uygulamadan şifre değiştirmene izin vermiyor.",
    "accountSettings.managedByProvider":
        "Şifren, oturumların ve hesabın oturum açma sağlayıcının hesap sayfasından yönetilir.",
    "accountSettings.manageAccount": "Hesabı Yönet",
    "accountSettings.emailPhoneNumbers": "E-posta ve telefon numaraları",
    "accountSettings.noEmailAddressesOrPhoneNumbers":
        "Bu hesaba bağlı e-posta adresi veya telefon numarası yok.",
    "accountSettings.email": "E-posta",
    "accountSettings.phone": "Telefon",
    "accountSettings.thisServerDoesNotAllowManaging":
        "Bu sunucu bunları bu uygulamadan yönetmene izin vermiyor.",
    "accountSettings.threePidsManagedByProvider":
        "Bunlar oturum açma sağlayıcının hesap sayfasından yönetilir.",
    "accountSettings.logOut": "Çıkış Yap",
    "accountSettings.lastDeviceTitle": "Oturum açtığın tek cihaz bu",
    "accountSettings.lastDeviceBackedUp":
        "Şifreli geçmişin yedeklendi, ama tekrar oturum açtıktan sonra okumak için kurtarma anahtarın gerekli.",
    "accountSettings.lastDeviceNoBackup":
        "Çıkış yapmak bu cihazda saklanan şifreleme anahtarlarını kalıcı olarak siler. Anahtar yedeği veya başka bir doğrulanmış cihaz olmadan şifreli mesaj geçmişin kurtarılamaz.",
    "accountSettings.logOutAnyway": "Yine de çıkış yap",
    "accountSettings.dangerZone": "Tehlike bölgesi",
    "accountSettings.deactivateAccount": "Hesabı devre dışı bırak…",
    "accountSettings.deactivationIsPermanentAndCannotBe":
        "Devre dışı bırakma kalıcıdır ve geri alınamaz.",
    "accountSettings.eraseMessagesWherePossible":
        "Mümkün olduğunca mesajları sil",
    "accountSettings.deactivating": "Devre dışı bırakılıyor…",
    "accountSettings.deactivateAccount2": "Hesabı Devre Dışı Bırak",
    "accountSettings.avatarUploadFailed": "Avatar yüklenemedi",
    "accountSettings.failedToRemoveAvatar": "Avatar kaldırılamadı",
    "accountSettings.failedToSaveName": "Ad kaydedilemedi",
    "accountSettings.couldNotSetPresence": "Durum ayarlanamadı",
    "accountSettings.failedToChangePassword": "Şifre değiştirilemedi",
    "accountSettings.failedToDeactivateAccount":
        "Hesap devre dışı bırakılamadı",
    // src/lib/components/layout/AccountSwitcher.svelte
    "accountSwitcher.signOut": "{userId} oturumunu kapat",
    "accountSwitcher.confirm": "Doğrula",
    "accountSwitcher.signOut2": "Çıkış yap",
    "accountSwitcher.addAccount": "Hesap ekle",
    "accountSwitcher.accountMenu": "Hesap menüsü",
    "accountSwitcher.closeAccountMenu": "Hesap menüsünü kapat",
    "accountSwitcher.back": "Geri",
    "accountSwitcher.setYourStatus": "Durumunu ayarla",
    "accountSwitcher.setAStatus": "Bir durum ayarla",
    "accountSwitcher.editProfile": "Profili düzenle",
    "accountSwitcher.switchAccounts": "Hesapları değiştir",
    "accountSwitcher.couldNotSetPresence": "Durum ayarlanamadı",
    "accountSwitcher.signOutFailed":
        "Sunucu tarafında oturum sonlandırma onaylanamadı",
    // src/lib/components/layout/ActiveCallBanner.svelte
    "activeCallBanner.openCall": "Aramayı aç",
    "activeCallBanner.open": "Aç",
    "activeCallBanner.ringing": "Çalıyor…",
    "activeCallBanner.voiceCallInCall": "Sesli arama · {length} aramada",
    "activeCallBanner.leave": "Ayrıl",
    // src/lib/components/settings/AppearanceSettings.svelte
    "appearanceSettings.rightAlignMyMessagesBubbleLayout":
        "Mesajlarımı sağa hizala",
    "appearanceSettings.displayYourOwnMessagesOnThe":
        "Kendi mesajlarını sağda göster",
    "appearanceSettings.bubbleAllMessages": "Tüm mesajlar için balonlar",
    "appearanceSettings.bubbleAllMessagesDesc":
        "Herkesin mesajlarını balon içinde göster, yalnızca seninkileri değil",
    "appearanceSettings.messageSpacing": "Mesaj aralığı",
    "appearanceSettings.messageSpacingDesc":
        "Mesajları ne kadar sıkı paklemek. Aynı gönderenin ardışık mesajları ne kadar süre tek başlık altında kalacağını ve mesajlar arasındaki dikey boşluğu etkiler.",
    "appearanceSettings.spacingNone": "Yok (gruplandırma yok)",
    "appearanceSettings.spacingCompact": "Sıkı",
    "appearanceSettings.spacingCozy": "Rahat",
    "appearanceSettings.spacingRoomy": "Geniş",
    "appearanceSettings.threadPresentation": "İş parçacığı sunumu",
    "appearanceSettings.threadPresentationDesc":
        "İş parçacıklarının nasıl gösterileceği. Zaman çizelgesi yanıtları üst mesajın altına satır içi gösterir. Panel, Discord gibi yan panelde iş parçacıklarını açar.",
    "appearanceSettings.threadPresentationTimeline":
        "Zaman çizelgesi (satır içi)",
    "appearanceSettings.threadPresentationPanel": "Panel (yan çubuğu)",
    "appearanceSettings.replyPreviewStyle": "Yanıt önizleme stili",
    "appearanceSettings.replyPreviewStyleDesc":
        "Yanıt önizlemelerinin nasıl görüneceği. Bağlantılı üst mesaja görsel bir bağlantı gösterir. Kompakt minimal bilgi gösterir. Genişletilmiş yanıtlanan mesajın tamamını gösterir.",
    "appearanceSettings.replyPreviewConnected": "Bağlantılı",
    "appearanceSettings.replyPreviewCompact": "Kompakt",
    "appearanceSettings.replyPreviewExpanded": "Genişletilmiş",
    "appearanceSettings.usernameClickAction": "Kullanıcı adına tıklandığında",
    "appearanceSettings.usernameClickActionDesc":
        "Zaman çizelgesinde bir kullanıcı adına tıklandığında ne olacak. Bahset, yazıcıya @adı ekler. Profil, kullanıcının profil kartını açar.",
    "appearanceSettings.usernameClickMention": "Bahset",
    "appearanceSettings.usernameClickProfile": "Profili aç",
    "appearanceSettings.timelineEmoteSize": "Emoji ve çıkartma boyutu",
    "appearanceSettings.timelineEmoteSizeDesc":
        "Mesaj zaman çizelgesindeki emoji ve çıkartma boyutu. Varsayılan mesaj metni boyutunu takip eder.",
    "appearanceSettings.emoteSizeDefault": "Varsayılan",
    "appearanceSettings.emoteSize20": "20px",
    "appearanceSettings.emoteSize24": "24px",
    "appearanceSettings.emoteSize32": "32px",
    "appearanceSettings.emoteSize48": "48px",
    "appearanceSettings.emoteSize64": "64px",
    "appearanceSettings.captionPosition": "Altyazı konumu",
    "appearanceSettings.captionPositionDesc":
        "Medya mesajlarında altyazının nerede gösterileceği. Satır içi, medyanın altındaki altyazıyı gösterir. Yukarı/aşağı mesaja göre konumlandırır. Gizli altyazı göstermez.",
    "appearanceSettings.captionAbove": "Medyanın üstünde",
    "appearanceSettings.captionBelow": "Medyanın altında",
    "appearanceSettings.captionInline": "Satır içi (medya sonrası)",
    "appearanceSettings.captionHidden": "Gizli",
    "appearanceSettings.messageSwipeAction": "Mesajda sağa kaydır",
    "appearanceSettings.messageSwipeActionDesc":
        "Bir mesajda sağa kaydırıldığında yapılacak işlem. WhatsApp tarzı: yanıtlamak için kaydır.",
    "appearanceSettings.messageSwipeReply": "Yanıtla",
    "appearanceSettings.messageSwipeNone": "Yok",
    "appearanceSettings.messageDoubleTapAction": "Mesaja çift dokun",
    "appearanceSettings.messageDoubleTapActionDesc":
        "Bir mesaja çift dokunulduğunda yapılacak işlem. WhatsApp tarzı: çift dokunarak ❤️ tepkisi ver.",
    "appearanceSettings.messageDoubleTapReact": "Tepki ver (❤️)",
    "appearanceSettings.messageDoubleTapNone": "Yok",
    "appearanceSettings.highlightMentions": "Bahsetmeleri vurgula",
    "appearanceSettings.highlightMentionsDesc":
        "Sendan bahseden, sana yanıt veren veya vurgulama kurallarına uyan mesajlarda sarı vurgu göster. Vurguyu tamamen gizlemek için kapat.",
    "appearanceSettings.showNameColours": "İsim renklerini göster",
    "appearanceSettings.drawPeopleSNamesInThe":
        "İnsanların adlarını profillerinde seçtikleri renkte yaz. Herkes için normal metin rengini kullanmak için kapat.",
    "appearanceSettings.splitHomeDms": "Doğrudan mesajları Ana sayfadan ayır",
    "appearanceSettings.splitHomeDmsDesc":
        "Doğrudan mesajları alan çubuğunda kendi düğmeleri altında, yalnızca odaları Ana sayfa altında göster.",
    "appearanceSettings.spaceClickOverview":
        "Oda açmak yerine alan genel görünümünü göster",
    "appearanceSettings.spaceClickOverviewDesc":
        "Alan çubuğunda bir alana, Ana sayfaya veya Doğrudan mesajlara tıklamak oda açmadan genel görünümü gösterir. Klavyeyle geçiş değişmez.",
    "appearanceSettings.keepRoomListOpen": "Oda listesini açık tut",
    "appearanceSettings.roomListStyle": "Oda listesi stili",
    "appearanceSettings.roomListStyleHint":
        "Kanallar odaları alanlarının sırasına göre listeler. Klasik her şeyi en son etkinliğe göre tek listede, resimler ve en yeni mesajla gösterir, doğrudan mesajlar Ana sayfada karışır.",
    "appearanceSettings.roomListChannels": "Kanallar",
    "appearanceSettings.roomListClassic": "Klasik",
    "appearanceSettings.donTAutoCloseTheRoom":
        "Alanlar veya Ana sayfa arasında geçiş yaparken oda listesini otomatik kapatma. Bir oda veya doğrudan mesaj açmak her zaman listeyi kapatır.",
    "appearanceSettings.timestamps": "Zaman damgaları",
    "appearanceSettings.timeFormat": "Saat biçimi",
    "appearanceSettings.dateFormat": "Tarih biçimi",
    "appearanceSettings.customDatePattern": "Özel tarih deseni",
    "appearanceSettings.yyyyMmDd": "yyyy-MM-dd",
    "appearanceSettings.preview": "Önizleme:",
    "appearanceSettings.dateFnsTokensEGYyyy":
        "· date-fns belirteçleri, ör. yyyy-MM-dd",
    "appearanceSettings.invalidFormatUseLowercaseDateFns":
        "Geçersiz biçim - yyyy-MM-dd gibi küçük harfli date-fns belirteçleri kullan.",
    "appearanceSettings.alwaysShowAbsoluteDates":
        "Her zaman mutlak tarihleri göster",
    "appearanceSettings.replaceTodayAndYesterdayWithThe":
        'Her yerde "Bugün" ve "Dün" yerine tam tarihi yaz.',
    "appearanceSettings.reduceMotion": "Hareketi azalt",
    "appearanceSettings.minimizeAnimationsAndTransitionsYourDevice":
        'Animasyonları ve geçişleri en aza indir. Cihazının sistem "hareketi azalt" ayarına da her zaman uyulur.',
    "appearanceSettings.custom": "Özel",
    "appearanceSettings.12Hour": "12 saatlik",
    "appearanceSettings.24Hour": "24 saatlik",
    "appearanceSettings.language": "Dil ve bölge",
    "appearanceSettings.layout": "Yerleşim",
    "appearanceSettings.displayLanguage": "Görüntüleme dili",
    "appearanceSettings.displayLanguageHint":
        "Quark'ın menü ve düğmelerinin gösterildiği dil. Değiştirmek uygulamayı yeniden yükler.",
    // src/routes/app/+page.svelte
    "appPage.redirecting": "Yönlendiriliyor…",
    // src/lib/components/layout/AppSettings.svelte
    "appSettings.backToSettings": "Ayarlara dön",
    "appSettings.closeSettings": "Ayarları kapat",
    "appSettings.searchSettings": "Ayarlarda ara…",
    "appSettings.searchSettings2": "Ayarlarda ara",
    "appSettings.noSettingsMatch": "Eşleşen ayar yok",
    "appSettings.noSettingsMatch2": '"{searchQuery}" ile eşleşen ayar yok.',
    "appSettings.resultCount": "{count, plural, one {# sonuç} other {# sonuç}}",
    // src/lib/components/layout/AppShell.svelte
    "appShell.quark": "({notificationCount}) Quark",
    "appShell.redirecting": "Yönlendiriliyor…",
    "appShell.notificationAccountNotSignedIn":
        "Bu bildirim {userId} için, bu cihazda oturum açık değil.",
    "appShell.notificationInThread": "{room} › {thread}",
    "appShell.notificationThread": "Konu",
    "appShell.noRoomsYet": "Henüz oda yok",
    "appShell.resizeRoomList": "Oda listesini boyutlandır",
    "appShell.createARoomOrStartA":
        "Başlamak için bir oda oluştur veya doğrudan mesaj başlat.",
    "appShell.nothingInHome": "Ana sayfada bir şey yok",
    "appShell.allOfYourRoomsLiveIn":
        "Tüm odaların alanlarda - görmek için birini aç. Bir alanın dışındaki odalar ve doğrudan mesajlar burada görünür.",
    "appShell.noDmOpen": "Açık sohbet yok",
    "appShell.noDmOpenDesc":
        "Listeden bir doğrudan mesaj seç veya yeni bir tane başlat.",
    "appShell.openRoomList": "Oda Listesini Aç",
    "appShell.someone": "Herhangi biri",
    "appShell.isCalling": "{name} arıyor",
    "appShell.incomingCall": "Gelen arama",
    "appShell.offlineMessageStorageIsUnavailableThis":
        "Bu oturumda çevrimdışı mesaj depolama kullanılamıyor, bu yüzden geçmiş bir sonraki sefer için kaydedilmez.",
    "appShell.couldnTSendYourReplyIt":
        "Yanıtın gönderilemedi. Taslak olarak kaydedildi.",
    "appShell.yourNotificationReplyWasSavedAs":
        "Bildirim yanıtın taslak olarak kaydedildi",
    // src/lib/components/settings/BlockedUsersSettings.svelte
    "blockedUsersSettings.messagesFromBlockedUsersAreHidden":
        "Engellenen kullanıcıların mesajları her odada gizlenir. Liste hesabında saklanır ve tüm oturumlarında geçerlidir.",
    "blockedUsersSettings.youHavenTBlockedAnyone": "Kimseyi engellemedin.",
    "blockedUsersSettings.failed": "Başarısız",
    // src/lib/components/settings/HiddenStickerSendersSettings.svelte
    "hiddenStickerSendersSettings.stickersAreHiddenOnThisDevice":
        "Bu kişilerin çıkartmaları bu cihazda gizli. Mesajları görünür kalır.",
    "hiddenStickerSendersSettings.noneHidden":
        "Kimsenin çıkartmasını gizlemedin.",
    "hiddenStickerSendersSettings.unhide": "Göster",
    // src/lib/components/layout/CallParticipantMenu.svelte
    "callParticipantMenu.profile": "Profil",
    "callParticipantMenu.input": "Giriş",
    "callParticipantMenu.output": "Çıkış",
    "callParticipantMenu.opening": "Açılıyor…",
    "callParticipantMenu.message": "Message",
    "callParticipantMenu.mention": "Sizden bahsediyor",
    "callParticipantMenu.userVolume": "Kullanıcı ses düzeyi",
    "callParticipantMenu.soundboardVolume": "Ses panosu ses düzeyi",
    "callParticipantMenu.shareVolume": "Paylaşım ses düzeyi",
    "callParticipantMenu.hideVideo": "Videoyu gizle",
    "callParticipantMenu.muteShare": "Ekran paylaşımının sesini kapat",
    "callParticipantMenu.kicking": "Atılıyor…",
    "callParticipantMenu.confirmKick": "{name} atılsın mı?",
    "callParticipantMenu.kickFromRoom": "{name} kullanıcısını odadan at",
    "callParticipantMenu.banning": "Yasaklanıyor…",
    "callParticipantMenu.confirmBan": "{name} yasaklansın mı?",
    "callParticipantMenu.ban": "{name} yasakla",
    "callParticipantMenu.couldNotOpenADirectMessage":
        "Doğrudan mesaj açılamadı",
    "callParticipantMenu.couldNotKick": "{name} atılamadı",
    "callParticipantMenu.couldNotBan": "{name} yasaklanamadı",
    "callParticipantMenu.disconnectFromVoice": "Sesten bağlantıyı kes",
    "callParticipantMenu.disconnecting": "Bağlantı kesiliyor…",
    "callParticipantMenu.confirmDisconnect":
        "{name} sesten bağlantısı kesilsin mi?",
    "callParticipantMenu.couldNotDisconnect": "{name} sesten çıkarılamadı",
    "callKick.notPermitted": "Bu üyenin ses bağlantısını kesemezsin",
    "callKick.removedFromVoice": "{name} seni ses kanalından çıkardı",
    "callKick.removedByServer": "Aramadan çıkarıldın",
    // src/lib/components/layout/CallView.svelte
    "callEncryption.encrypted":
        "Uçtan uca şifreli: yalnızca bu aramadaki kişiler görüp duyabilir.",
    "callEncryption.encryptedShort": "Şifrelenmiş",
    "callEncryption.partial":
        "Uçtan uca şifreli, {names} hariç: onların uygulaması ses ve videoyu şifresiz gönderir. Onları duyup görebilirsin, ama uygulamaları şifreli aramayı destekleyene kadar seni duyup göremezler.",
    "callEncryption.partialShort": "Kısmen şifreli",
    "callEncryption.notEncrypted":
        "Uçtan uca şifreli değil: arama sunucusu bu aramayı görüp duyabilir. Şifreli odalardaki aramalar şifrelidir.",
    "callPopout.blocked":
        "Açılır pencere açılamadı. Bu site için açılır pencerelere izin ver ve tekrar dene.",
    "callPopout.bringBack": "Geri getir",
    "callPopout.focusWindow": "Pencereyi göster",
    "callPopout.inOtherWindow": "Bu arama bir açılır pencerede açık.",
    "callPopout.popOut": "Aramayı ayrı pencerede aç",
    "callPopout.returnToMain": "Ana pencereye dön",
    "callPopout.windowTitle": "{room} (arama)",
    "callView.ringing": "Çalıyor…",
    "callView.closeCallView": "Arama görünümünü kapat",
    "callView.noOneIsInThisCall": "Bu aramada kimse yok",
    "callView.backToGrid": "Izgaraya dön",
    "callView.widgets": "Widget'lar",
    "callView.noWidgets": "Bu odada widget yok.",
    "callView.openWidgetInCall": "{widget} aramada aç",
    "callView.closeWidgetInCall": "{widget} aramada kapat",
    "callView.focusWidget": "{widget} göster",
    "callView.closeWidget": "Widget'ı kapat",
    "callView.widgetInMainWindow": "Ana pencerede aç",
    "callView.widgetInCall": "Aramada aç",
    "callView.openInCall": "Aramada aç",
    "callView.showWidgetHere": "Bunun yerine burada göster",
    "callView.screenShareQuality": "Ekran paylaşımı kalitesi",
    "callView.optionsFor": "{name} için seçenekler",
    "callView.muted": "Sessiz",
    "callView.deafened": "Sesi kapatıldı",
    "callView.mutedForYou": "Senin için sessize alındı",
    "callView.deviceCountPill": "{count} cihaz",
    "callView.thisDevice": "Bu cihaz",
    "callView.enableAudio": "Sesi etkinleştir",
    "callView.onHold": "Başka bir arama etkinken beklemede",
    "callView.resume": "Devam et",
    "callView.speakerOn": "Hoparlörü kullan",
    "callView.speakerOff": "Hoparlör kullanımını durdur",
    "callView.unmute": "Sesi aç",
    "callView.undeafen": "Sesini aç",
    "callView.deafen": "Sesini kapat",
    "callView.disconnect": "Bağlantıyı kes",
    "callView.joinCall": "Aramaya katıl",
    "callView.muteShareAudio": "Paylaşım sesini kapat",
    "callView.unmuteShareAudio": "Paylaşım sesini aç",
    "callView.you": "Sen",
    "callView.sScreen": "{name} ekranı",
    "callView.yourScreen": "Ekranın",
    "callView.exitSpotlightFor": "{label} için spot ışığından çık",
    "callView.spotlight": "{label} öne çıkar",
    // src/lib/components/messages/CreatePollDialog.svelte
    "createPollDialog.createPoll": "Anket oluştur",
    "createPollDialog.question": "Soru",
    "createPollDialog.askSomething": "Bir şey sor…",
    "createPollDialog.options": "Ayarlar",
    "createPollDialog.option": "Seçenek {value}",
    "createPollDialog.removeOption": "Seçeneği kaldır",
    "createPollDialog.addOption": "+ Seçenek ekle",
    "createPollDialog.results": "Sonuçlar",
    "createPollDialog.showAsPeopleVote": "İnsanlar oy verdikçe göster",
    "createPollDialog.hideUntilClosed": "Kapanana kadar gizle",
    "createPollDialog.allowSelectingMultipleOptions":
        "Birden fazla seçenek seçmeye izin ver",
    "createPollDialog.creating": "Oluşturuluyor…",
    "createPollDialog.failedToCreatePoll": "Anket oluşturulamadı",
    // src/lib/components/layout/CryptoUnavailableBanner.svelte
    "cryptoUnavailableBanner.offOutOfStorage":
        "Bu cihazda depolama dolduğu için şifreleme kapalı: şifreli mesajlar okunamaz ve gönderilemez. Yer aç, sonra tekrar dene.",
    "cryptoUnavailableBanner.offLocked":
        "Bir bildirim hala anahtarlarını kullandığı için bu cihazda şifreleme kapalı: şifreli mesajlar okunamaz ve gönderilemez.",
    "cryptoUnavailableBanner.offOther":
        "Bu cihazda şifreleme kapalı: şifreli mesajlar okunamaz ve gönderilemez ve şifreleme anahtarları yayımlanmadı.",
    "cryptoUnavailableBanner.tryAgain": "Yeniden deneyin",
    "cryptoUnavailableBanner.freeUpSpaceFirst": "Önce yer aç",
    "cryptoUnavailableBanner.syncPaused":
        "Şifreleme başlatılamadı, bu yüzden bu oturum başkalarının sana gönderdiği şifreleme anahtarlarını korumak için eşitlemeyi durdurdu. Tekrar denemek için yeniden yükle.",
    "cryptoUnavailableBanner.dismissEncryptionWarning":
        "Şifreleme uyarısını kapat",
    // src/lib/components/layout/SoundboardPopover.svelte, settings/SoundPackEditor.svelte
    "soundboard.title": "Ses panosu",
    "soundboard.yourVolume": "Seslerinin ses düzeyi",
    "soundboard.empty":
        "Henüz ses yok. Ayarlar, İfadeler altından veya bir odanın ayarlarından ekle.",
    "soundboard.sendFailed": "Bu ses aramaya gönderilemedi.",
    "soundboard.add": "Ses ekle",
    "soundboard.limits": "{seconds} saniye ve {kb} KB'a kadar ses dosyaları.",
    "soundboard.pack": "Paket",
    "soundboard.newPack": "Yeni paket",
    "soundboard.packName": "Paket adı",
    "soundboard.enterAPackName": "Bir paket adı gir.",
    "soundboard.name": "Ses adı",
    "soundboard.uploadFailed": "Ses yüklenemedi.",
    "soundboard.removeFailed": "Bu kaldırılamadı.",
    "soundboard.previewFailed": "Bu ses çalınamadı.",
    "soundboard.preview": "Önizleme",
    "soundboard.remove": "Sesi kaldır",
    "soundboard.notFound": "Bu ses artık pakette değil.",
    "soundboard.noSounds": "Bu pakette ses yok",
    "soundboard.deletePack": "Paketi sil",
    "soundboard.confirmDeletePack":
        '"{name}" paketi ve tüm sesleri silinsin mi?',
    "soundboard.inheritedFrom": "Kaynak: {sourceName}",
    "soundboard.addToMine": "Benimkine ekle",
    "soundboard.useEverywhere": "Her aramada kullan",
    "soundboard.usedEverywhere": "Her aramada",
    "soundboard.useEverywhereHint":
        "Bu paketi yalnızca bu odada değil, her odadaki aramalarında öner.",
    "soundboard.globalFailed": "Bu paketin önerileceği yer değiştirilemedi.",
    "soundboard.addedToYours":
        "{count, plural, one {Paketine # ses eklendi.} other {Paketine # ses eklendi.}}",
    "soundboard.heardInCall": "Bu aramada çalındı",
    "soundboard.addToMySoundboard": "Ses panoma ekle",
    "soundboard.addToMineNamed": "{name} sesini ses panoma ekle",
    "soundboard.copyFailed": "Ses eklenemedi.",
    "soundboard.joinSoundFailed": "Katılım sesin kaydedilemedi.",
    "soundboard.alreadyYours": "Zaten paketinde.",
    // src/lib/matrix/soundboard.ts
    "soundboard.badName":
        "1 ile 100 arasında harf, rakam, tire veya alt çizgi kullan (A-Z, 0-9). Boşluklar alt çizgi olur.",
    "soundboard.noPermission": "Bu odadaki sesleri düzenleyemezsin.",
    "soundboard.notAudio": "Bu bir ses dosyası değil.",
    "soundboard.tooBig": "Bu dosya çok büyük.",
    "soundboard.tooLong":
        "Sesler en fazla {seconds} saniye uzunluğunda olabilir.",
    "soundboard.unreadable": "Bu ses dosyası okunamadı.",
    "soundboard.emoji": "Emoji",
    "soundboard.noEmoji": "Emoji yok",
    "soundboard.clearEmoji": "Emojiyi temizle",
    "soundboard.editEmoji": "Emojiyi düzenle",
    "soundboard.emojiFailed": "Bu emoji kaydedilemedi.",
    // src/lib/components/settings/CustomPackSettings.svelte
    // src/lib/components/ui/PackUploadForm.svelte
    "packUpload.chooseImage": "Resim seç",
    "packUpload.chooseSound": "Ses seç",
    "packUpload.stop": "Dur",
    "packUpload.failed": "Bu dosya eklenemedi.",
    // Sound volume: PackUploadForm and SoundPackEditor
    "packUpload.volume": "Ses düzeyi",
    "packUpload.normalize": "Normalleştir",
    "packUpload.clipping":
        "Bu ses düzeyinde ses kırpılır. Bozulmayı önlemek için düşür.",
    "soundboard.normalize": "Ses düzeyini normalleştir",
    "soundboard.confirmNormalize":
        '"{name}" sesinin düzeyi normalleştirilsin mi? Hedef yükseklikten 1 dB veya daha fazla sapan her ses yeniden kodlanır, bu da kalitesini biraz düşürebilir.',
    "soundboard.normalizeProgress":
        "{total} sesin {done} tanesi normalleştiriliyor",
    "soundboard.normalizeStop": "Dur",
    "soundboard.normalizeDone":
        "Normalleştirilen {changed}, atlanan {skipped}, başarısız {failed}.",
    "soundboard.normalizeStopped":
        "Durduruldu. Normalleştirilen {changed}, atlanan {skipped}, başarısız {failed}.",
    "soundboard.normalizeFailed": "Normalleştirilmiş sesler kaydedilemedi.",
    "customPackSettings.add": "{singular} ekle",
    "customPackSettings.shortcode": "kısa kod",
    "customPackSettings.sticker": "Çıkartma",
    "customPackSettings.remove": "{toLowerCase} kaldır",
    "customPackSettings.image": "Resim",
    "customPackSettings.chooseAtLeastOneUsage": "En az bir kullanım seç.",
    "customPackSettings.failedToRemove": "{singular} kaldırılamadı",
    "customPackSettings.failedToUpdateUsage": "Kullanım güncellenemedi",
    "customPackSettings.noCustomImages": "Özel resim yok",
    "customPackSettings.noCustomEmojis": "Özel emoji yok",
    "customPackSettings.noCustomStickers": "Özel çıkartma yok",
    "customPackSettings.stagedPreview": "Seçili resim önizlemesi",
    // src/lib/components/debug/DebugEventItem.svelte
    "debugEventItem.stateKey": "state_key",
    "debugEventItem.empty": "(boş)",
    "debugEventItem.redacted": "[SİLİNDİ]",
    "debugEventItem.id": "id: {eventId}",
    // src/lib/components/debug/DebugPanel.svelte
    "debugPanel.debugPanel": "HATA AYIKLAMA PANELİ",
    "debugPanel.sync": "Eşitleme:",
    "debugPanel.refresh": "↻ yenile",
    "debugPanel.copied": "kopyalandı",
    "debugPanel.copy": "⧉ kopyala",
    "debugPanel.unreadState": "OKUNMAMIŞ DURUMU",
    "debugPanel.unread": "okunmamış:",
    "debugPanel.highlight": "Vurgula: ",
    "debugPanel.userid": "userId:",
    "debugPanel.readuptoid": "readUpToId:",
    "debugPanel.readidxInTimeline": "readIdx zaman çizelgesinde:",
    "debugPanel.noReceipt": "makbuz yok",
    "debugPanel.n1NotInWindow": "-1 (pencerede değil!)",
    "debugPanel.events": "/ {totalEvents} olay",
    "debugPanel.lastEventSender": "son olay gönderen:",
    "debugPanel.me": "(ben:",
    "debugPanel.notificationEventsAfterReadMarker":
        "okuma işaretinden sonraki bildirim olayları:",
    "debugPanel.from":
        "[{formatTs}] {value} tarafından {getType} - {msgPreview}",
    "debugPanel.pushRules": "İTME KURALLARI",
    "debugPanel.default": "(varsayılan)",
    "debugPanel.actions": "actions: {stringify}",
    "debugPanel.conditions": "conditions: {stringify}",
    "debugPanel.noPushRulesFound": "itme kuralı bulunamadı",
    "debugPanel.readReceiptsEventsWithReceipts":
        "OKUMA MAKBUZLARI ({length} makbuzlu olay)",
    "debugPanel.noReceipts": "makbuz yok",
    "debugPanel.urlPreviewInspector": "URL ÖNİZLEME DENETLEYİCİSİ",
    "debugPanel.https": "https://...",
    "debugPanel.storeMessagesWhatTheUiRenders":
        "DEPO MESAJLARI ({length}) - arayüzün gösterdiği",
    "debugPanel.redacted": "[SİLİNDİ]",
    "debugPanel.rel": "rel={relType}",
    "debugPanel.empty": "boş",
    "debugPanel.pendingEvents": "BEKLEYEN OLAYLAR ({length})",
    "debugPanel.rawTimelineEvents": "HAM ZAMAN ÇİZELGESİ ({length} olay)",
    // src/lib/components/settings/GpuDebug.svelte
    "gpuDebug.title": "GPU",
    "gpuDebug.hardwareAcceleration": "Donanım hızlandırma",
    "gpuDebug.hardwareAccelerationHint":
        "Videolar siyah görünüyorsa veya pencere yanlış çiziliyorsa bunu kapat. Yeniden başlatmadan sonra geçerli olur.",
    "gpuDebug.gameAuto": "Bir oyun çalışırken GPU'yu duraklat",
    "gpuDebug.gameAutoHint":
        "GPU bir oyun çalışırken sürekli çöküyorsa (oyun belleğini tutuyorsa), Quark donanım hızlandırmasız yeniden başlar ve oyun kapandığında hızlandırmayla tekrar başlar. Ayarlar > Genel'de oyun algılamayı gerektirir. Bir aramanın bitmesini bekler.",
    "gpuDebug.gameAutoActive": "Oyun kapanana kadar GPU olmadan çalışıyor.",
    "gpuDebug.nvidiaVideo": "NVIDIA video kod çözme",
    "gpuDebug.nvidiaVideoHint":
        "Chromium'un Vulkan işleyicisi üzerinden NVIDIA GPU'larda videoyu çözer. Otomatik, ekranlarını bir NVIDIA GPU sürüyorsa açar. Wayland'de Vulkan kullanılmaz ve Otomatik bunu kapalı bırakır; orada Vulkan seçmek bunun yerine OpenGL üzerinden donanım kod çözmeyi dener (deneysel).",
    "gpuDebug.nvidiaVideoActive": "Şu anda kullanımda.",
    "gpuDebug.nvidiaVideoInactive": "Şu anda kullanımda değil.",
    "gpuDebug.nvidiaVideoFailed":
        "GPU işlemi çöktükten sonra Quark GL yoluna geri döndü. Tekrar denemek için Vulkan seç.",
    "gpuDebug.nvidiaVideoAuto": "Otomatik",
    "gpuDebug.nvidiaVideoVulkan": "Vulkan",
    "gpuDebug.nvidiaVideoOff": "Kapalı",
    "gpuDebug.restartToApply":
        "Bu değişikliği uygulamak için Quark'ı yeniden başlat.",
    "gpuDebug.restart": "Yeniden başlat",
    "gpuDebug.videoDecoding": "Video kod çözme",
    "gpuDebug.decodeHardware": "Donanım",
    "gpuDebug.decodeSoftware": "Yazılım",
    "gpuDebug.decodeUnsupported": "Desteklenmiyor",
    "gpuDebug.videoEncode": "Donanım video kodlama",
    "gpuDebug.videoEncodeHint":
        "Kamera ve ekran paylaşımını, sürücünün desteklediği codec'ler için GPU'da kodlar. Başkaları senden siyah, donmuş veya bozuk bir akış görüyorsa bunu kapat. Yeniden başlatmadan sonra geçerli olur.",
    "gpuDebug.videoEncodeCrashed":
        "Kodlama sırasında grafik sürücüsü çöktüğü için otomatik kapatıldı. Bir sürücü güncellemesinden sonra tekrar açılır veya yeniden denemek için tekrar aç.",
    "gpuDebug.videoEncoding": "Video kodlama",
    "gpuDebug.videoEncodingHint":
        "Aramalar Ses ve Video bölümünde seçilen codec'i gönderir (varsayılan H.264). Arama istatistikleri paneli bir aramanın hangi kodlayıcıyı kullandığını gösterir.",
    "gpuDebug.memoryReport": "Bellek raporu",
    "gpuDebug.memoryReportHint":
        "Quark'ın işlemlerinin kullandığı belleği, GPU işlemindeki video belleği dahil, neyin tuttuğuna göre ayrıştırır. Sorun görünürken ekranda ölç, sonra raporu hata bildirimine kopyala.",
    "gpuDebug.repaint": "Yeniden çiz",
    "gpuDebug.repaintHint":
        "Pencereyi sıfırdan çizmek için GPU işlemini yeniden başlatır. Pencerenin bazı kısımları siyah veya beyaz kutular olarak ya da yanlış yerde görünürse kullan - bu, video belleği bittikten sonra olabilir. Aramalar devam eder. Tepsi menüsünde de var.",
    "gpuDebug.memoryMeasure": "Ölç",
    "gpuDebug.memoryMeasuring": "Ölçülüyor…",
    "gpuDebug.memoryRecord": "Zaman içinde belleği kaydet",
    "gpuDebug.memoryRecordHint":
        "Bellek raporunu düzenli aralıklarla alır ve Ayarlar kapalıyken de sürdürür, böylece Quark'ı normal kullanıp geri dönebilirsin. Her birinin ilk, en düşük, en yüksek ve en son boyutunu gösterir ve her örneği grafik için CSV olarak kaydeder.",
    "gpuDebug.memoryRecordInterval": "Aralık",
    "gpuDebug.memoryRecordEvery": "Her {seconds} sn",
    "gpuDebug.memoryRecordStart": "Kaydet",
    "gpuDebug.memoryRecordStop": "Dur",
    "gpuDebug.memoryRecordStatus": "{elapsed} boyunca {count} örnek",
    "gpuDebug.memoryRecordCsv": "CSV kaydet",
    "gpuDebug.encodeTest": "H.264 kodlama testini çalıştır",
    "gpuDebug.encodeTestHint":
        "Her boyut için 60 kareyi aramanın yaptığı gibi kodlar. Donanım her karede yazılımdan çok daha hızlı olmalı.",
    "gpuDebug.encodeTestRejected": "Kodlayıcı tarafından reddedildi",
    "gpuDebug.encodeTestResult": "{chunks} parça, kare başına {ms} ms",
    "gpuDebug.skiaGraphite": "Skia Graphite işleyici (deneysel)",
    "gpuDebug.skiaGraphiteHint":
        "Arayüzü Ganesh yerine Chromium'un yeni Graphite işleyicisiyle çizer. İşlemeyi denemek için aç veya pencere titriyor ya da yanlış çiziliyorsa kapat. Donanım hızlandırma gerektirir. Yeniden başlatmadan sonra geçerli olur.",
    "gpuDebug.skiaGraphiteFailed":
        "Başlatılamadığı veya GPU işlemini çökerttiği için otomatik kapatıldı. Yeniden denemek için tekrar aç.",
    "gpuDebug.nvidiaEncode": "NVIDIA video kodlama (deneysel)",
    "gpuDebug.nvidiaEncodeHint":
        "Quark'ın kendi VA-API sürücüsü üzerinden NVENC ile H.264 aramaları ve ekran paylaşımlarını kodlar. Video kod çözme yukarıdaki gibi kalır. Yeniden başlatmadan sonra geçerli olur.",
    "gpuDebug.featureStatus": "Özellik durumu",
    "gpuDebug.details": "Ayrıntılar",
    "settingsNav.keybinds": "Kısayollar",
    "settingsSearch.keyboardShortcuts": "Klavye kısayolları",
    "keybinds.intro":
        "Değiştirmek için bir kısayola tıkla, sonra yeni tuşlara bas. Kısayollar Quark odaktayken çalışır. Konuşmak için bas ve tut ile susturmak için bas ve tut bir fare yan düğmesini veya tek bir değiştirici tuşu da kullanabilir.",
    "keybinds.resetAll": "Hepsini sıfırla",
    "keybinds.removedFrom": "Bu tuşlar alındı: {actions}",
    "keybinds.changeFor": "{action} için kısayolu değiştir",
    "keybinds.pressKey": "Tuşlara bas… (Esc iptal eder)",
    "keybinds.pressKeyOrButton":
        "Bir tuşa veya fare düğmesine bas… (Esc iptal eder)",
    "keybinds.notSet": "Ayarlanmadı",
    "keybinds.clear": "Kısayolu kaldır",
    "keybinds.clearFor": "{action} için kısayolu kaldır",
    "keybinds.reset": "Varsayılana sıfırla",
    "keybinds.resetFor": "{action} ayarını varsayılanına sıfırla",
    "keybinds.pushToTalkHint":
        "Bir tuş ayarlamak konuşmak için bas ve tut özelliğini açar: aramalarda mikrofonun yalnızca tuş basılıyken gönderir.",
    "keybinds.pushToMuteHint": "Bu tuş basılıyken mikrofonun sessize alınır.",
    "keybinds.globalVoice": "Quark odakta değilken de çalış",
    "keybinds.globalVoiceHint":
        "Konuşmak için bas ve tut, susturmak için bas ve tut, susturmayı aç/kapat, sesi kapatmayı aç/kapat ve yayıncı modunu aç/kapat başka bir uygulamadayken de çalışır. Quark yalnızca bunlara bağlı tuşları dinler ve diğer uygulamaların bu tuşları almasını engellemez.",
    "keybinds.globalWayland":
        "Burada kullanılamaz: bu Wayland masaüstü uygulamalara genel kısayol sunmuyor (GlobalShortcuts portalı), bu yüzden ses kısayolları yalnızca Quark odaktayken çalışır.",
    "keybinds.globalPermission":
        "Önce macOS'un buna izin vermesi gerekir: Sistem Ayarları > Gizlilik ve Güvenlik > Erişilebilirlik bölümünde Quark'ı aç, sonra Quark'a dön.",
    "keybinds.globalOpenSettings": "Sistem Ayarlarını Aç",
    "keybinds.globalError":
        "Quark diğer uygulamalardaki tuşları dinlemeye başlayamadı ({error}). Ses kısayolları Quark odaktayken çalışır.",
    "keybinds.globalPortalHint":
        "Konuşmak için bas ve tut, susturmak için bas ve tut, susturmayı aç/kapat, sesi kapatmayı aç/kapat ve yayıncı modunu aç/kapat başka bir uygulamadayken de çalışır. Wayland'de bu kısayolları Quark için masaüstün çalıştırır: onaylamanı isteyebilir veya başka tuşlar seçebilir, ve diğer uygulamalar o tuşları almayı bırakır.",
    "keybinds.globalPortalAssigned": "Masaüstünün atadığı tuşlar:",
    "keybinds.globalPortalMouse":
        "Fare düğmeleri masaüstü kısayolu olamaz: onlar için masaüstünün ayarlarından bir tuş seç.",
    "keybinds.globalPortalConfigure": "Sistem ayarlarında değiştir",
    "keybinds.globalPortalError":
        "Masaüstün kısayolları ayarlamadı ({error}). Tekrar denemek için bunu kapatıp aç.",
    "keybinds.helpTitle": "Klavye kısayolları",
    "keybinds.customize": "Özelleştir",
    "keybinds.category.navigation": "Navigasyon",
    "keybinds.category.chat": "Sohbet",
    "keybinds.category.voice": "Ses ve aramalar",
    "keybinds.category.app": "Uygulama",
    "keybinds.category.plugins": "Eklentiler",
    "keybinds.action.quickSwitcher": "Hızlı geçiş",
    "keybinds.action.prevChannel": "Önceki kanal",
    "keybinds.action.nextChannel": "Sonraki kanal",
    "keybinds.action.prevUnreadChannel": "Önceki okunmamış kanal",
    "keybinds.action.nextUnreadChannel": "Sonraki okunmamış kanal",
    "keybinds.action.prevMentionChannel": "Bahsedilen önceki kanal",
    "keybinds.action.nextMentionChannel": "Bahsedilen sonraki kanal",
    "keybinds.action.prevServer": "Önceki alan",
    "keybinds.action.nextServer": "Sonraki alan",
    "keybinds.action.goToHome": "Ana sayfaya git",
    "keybinds.action.goToSpace": "{n}. alana git",
    "keybinds.action.navigateBack": "Geri dön",
    "keybinds.action.navigateForward": "İleri git",
    "keybinds.action.previousTextChannel": "Önceki kanala dön",
    "keybinds.action.returnToCall": "Çağrıya geri dön",
    "keybinds.action.markChannelRead": "Kanalı okundu işaretle",
    "keybinds.action.markServerRead": "Alanı okundu işaretle",
    "keybinds.action.jumpToOldestUnread": "Okunmamış en eski mesaja atla",
    "keybinds.action.emojiPicker": "Emoji seçici",
    "keybinds.action.gifPicker": "GIF seçici",
    "keybinds.action.stickerPicker": "Çıkartma seçici",
    "keybinds.action.uploadFile": "Dosya yükle",
    "keybinds.action.search": "Ara",
    "keybinds.action.togglePins": "Sabitlenmiş mesajlar",
    "keybinds.action.toggleInbox": "Bildirim gelen kutusu",
    "keybinds.action.toggleMembers": "Üye listesi",
    "keybinds.action.toggleMute": "Susturmayı aç/kapat",
    "keybinds.action.toggleDeafen": "Ses kapatmayı aç/kapat",
    "keybinds.action.pushToTalk": "Konuşmak için bas ve tut",
    "keybinds.action.pushToMute": "Susturmak için bas ve tut",
    "keybinds.action.answerCall": "Gelen aramayı yanıtla",
    "keybinds.action.declineCall": "Gelen aramayı reddet",
    "keybinds.action.startCall": "Bu odada bir arama başlat veya katıl",
    "keybinds.action.toggleCamera": "Kamerayı aç/kapat",
    "keybinds.action.toggleScreenShare": "Ekran paylaşımını aç/kapat",
    "keybinds.action.leaveCall": "Aramadan ayrıl",
    "keybinds.action.openSettings": "Ayarları aç",
    "keybinds.action.createDm": "Yeni doğrudan mesaj",
    "draftDm.intro": "{name} ile doğrudan mesajlarının başlangıcı burası.",
    "draftDm.lazyNote":
        "İlk mesajını gönderene kadar hiçbir şey oluşturulmaz. {name} o zaman davet edilir.",
    "draftDm.placeholder": "{name} kişisine mesaj gönder",
    "draftDm.send": "Gönder",
    "draftDm.starting": "Sohbet başlatılıyor...",
    "draftDm.encrypted": "Uçtan uca şifreli olacak",
    "draftDm.discard": "Taslağı at",
    "draftDm.couldNotStart": "Sohbet başlatılamadı",
    "keybinds.action.createOrJoinSpace": "Bir alan oluştur veya alana katıl",
    "keybinds.action.shortcutsHelp": "Klavye kısayollarını göster",
    "keybinds.action.toggleDebug": "Hata ayıklama panelini aç/kapat",
    "keybinds.action.toggleStreamerMode": "Yayıncı modunu aç/kapat",
    "quickSwitcher.title": "Nereye gitmek istersin?",
    "quickSwitcher.placeholder":
        "Odalarda, doğrudan mesajlarda ve alanlarda ara",
    "quickSwitcher.recentAndUnread": "Son ve okunmamış",
    "quickSwitcher.noResults": "Eşleşme yok",
    "quickSwitcher.mentioned": "Bahsedilen",
    "quickSwitcher.space": "Alan",
    "quickSwitcher.home": "Ev",
    "quickSwitcher.hint":
        "Taşımak için ↑↓, açmak için Enter, kapatmak için Esc",
    // src/lib/components/settings/DebugSettings.svelte
    "debugSettings.developer": "Geliştirici",
    "debugSettings.showAllEvents": "Tüm olayları göster",
    "debugSettings.orderHints": "Mesaj sırası ipuçları",
    "debugSettings.orderHintsHint":
        "Quark mesajlarına sohbet kaydının altında ne olduğunu söyleyen bir ipucu ekler ve diğer Quark kullanıcılarının mesajlarını adını verdikleri mesajın altına koyar. Kapalıyken mesajlar sunucunun sırasına göre, Element'teki gibi görünür.",
    "debugSettings.disableGallerySend": "Galerileri gönderme",
    "debugSettings.disableGallerySendHint":
        "Birlikte seçilen ekler normalde tek açıklamalı tek bir galeri mesajı olarak gider (MSC4274, dm.filament.gallery olarak gönderilir). Açıkken her biri kendi mesajı olarak gider. Başkalarından gelen galeriler yine gösterilir.",
    "debugSettings.preUploadAttachments": "Göndermeden önce ekleri yükle",
    "debugSettings.preUploadAttachmentsHint":
        "Dosyaları eklenir eklenmez yüklemeye başlar, böylece gönderme daha hızlıdır. Göndermeden önce kaldırdığın dosyalar yine sunucunun yükleme sınırına sayılır. Veri tasarrufu için kapat.",
    "debugSettings.matrixUriRoomLinks": "Oda bağlantıları matrix: URI olarak",
    "debugSettings.matrixUriRoomLinksHint":
        "# ile seçilen odalar matrix.to bağlantıları yerine matrix: bağlantıları olarak gönderilir. Bazı diğer istemciler matrix: bağlantılarını açamaz.",
    "debugSettings.nativeMessageMenuOnDesktop":
        "Masaüstünde yerel mesaj menüsü",
    "debugSettings.nativeMessageMenuOnDesktopHint":
        "Bir mesaja sağ tıklamak Quark'ın menüsü yerine sistem menüsünü açar. Bu olmadan, sistem menüsü için Quark'ın menüsü açıkken tekrar sağ tıkla.",
    "debugSettings.imageMaxMegabytes": "En büyük resim boyutu (MB)",
    "debugSettings.imageMaxMegabytesHint":
        "Daha büyük resimler yüklenmek yerine bir indirme kartı gösterir. 0 = sınır yok.",
    "debugSettings.imageMaxMegapixels":
        "En büyük resim çözünürlüğü (megapiksel)",
    "debugSettings.imageMaxMegapixelsHint":
        "Daha fazla pikseli olan resimler yüklenmek yerine bir indirme kartı gösterir. 0 = sınır yok.",
    "debugSettings.stickyCallMembershipUnsupported":
        "Ana sunucun sabit olayları desteklemiyor.",
    "debugSettings.stickyCallMembership": "Sabit arama üyeliği",
    "debugSettings.stickyCallMembershipHint":
        "Aramalara m.call.member durum olayı yerine sabit bir m.rtc.member olayıyla (MSC4354) katıl. Yalnızca durum olaylarını okuyan istemciler, Quark 1.51 öncesi dahil, seni aramada görmez. Bir sonraki aramandan itibaren geçerli olur.",
    "debugSettings.indexSync": "Mesaj dizini eşitleme",
    "debugSettings.indexSyncHint":
        "Arama dizini girdileri diğer doğrulanmış oturumlarınla paylaşılır. İki oturumun da bu sürümü çalıştırması gerekir. Oturumlar: uygun / doğrulanmış / tümü. Parçalar: gönderilen / alınan.",
    "debugSettings.indexSyncOff":
        "Dizin eşitleme çalışmıyor: şifreli oda dizinlemesinin açık olması gerekir.",
    "debugSettings.indexSyncNow": "Şimdi eşitle",
    "debugSettings.indexSyncNever": "asla",
    "debugSettings.searchIndex": "Arama dizini",
    "debugSettings.searchIndexHint":
        "Bu cihazdaki her şifreli odanın tüm geçmişini arka planda yavaşça yerine şimdi dizinle. Çalışırken ağ ve depolama kullanır.",
    "debugSettings.searchIndexBuild": "Tam dizini şimdi oluştur",
    "debugSettings.searchIndexCancel": "İptal",
    "debugSettings.searchIndexBar": "Tam dizin ilerlemesi",
    "debugSettings.searchIndexProgress":
        "{total} odanın {done} tanesi bitti, {messages} mesaj eklendi",
    "debugSettings.searchIndexPages": "{pages} sayfa alındı",
    "debugSettings.searchIndexCurrentRoom": "Dizinleniyor: {room}",
    "debugSettings.searchIndexRecentRoom":
        "{room} odasındaki son mesajlar yakalanıyor",
    "debugSettings.searchIndexHistoryRoom":
        "{room} dizinleniyor, {date} tarihine kadar geri",
    "debugSettings.searchIndexStartRoom":
        "{room} dizinleniyor, ilk mesajına ulaşıldı",
    "debugSettings.searchIndexRetrying":
        "{count, plural, one {# oda hatayla karşılaştı ve sonra yeniden denenecek} other {# oda hatayla karşılaştı ve sonra yeniden denenecek}}",
    "debugSettings.searchIndexWaitingSync": "Eşitlemenin yetişmesi bekleniyor",
    "debugSettings.searchIndexComplete": "Bitti: her şifreli oda dizinlendi.",
    "debugSettings.searchIndexPartial":
        "Bitti, ama {failed} oda henüz tamamlanmadı. Arka plan tarayıcısı bunları yeniden deneyecek.",
    "debugSettings.searchIndexStorage": "Durduruldu: depolama neredeyse dolu.",
    "debugSettings.prefetchTitle": "Arka plan indirme (Android)",
    "debugSettings.prefetchHint":
        "Uygulama önde değilken şifreli geçmiş sayfalarını arka planda indirir. Dizin onları okuyana kadar şifreli kalırlar.",
    "debugSettings.prefetchPages": "Bekleyen sayfalar",
    "debugSettings.prefetchSize": "Boyut",
    "debugSettings.prefetchRooms": "Odalar",
    "debugSettings.prefetchLastRun": "Son çalışma",
    "debugSettings.prefetchLastResult": "Son sonuç",
    "debugSettings.prefetchLastError": "Son hata",
    "debugSettings.prefetchRefresh": "Yenile",
    "debugSettings.searchIndexAborted": "İptal edildi.",
    "debugSettings.searchIndexUnavailable":
        "Durduruldu: dizin bu cihazda çalışmıyor.",
    "debugSettings.searchIndexDisabled":
        "Önce gizlilik ayarlarında şifreli odalar için dizinlemeyi aç.",
    "debugSettings.searchIndexNotRunning":
        "Dizin şu anda çalışmıyor. Uygulamanın yüklenmesi bitince başlar.",
    "debugSettings.indexSyncSessions": "Oturumlar",
    "debugSettings.indexSyncAsked": "Sorulan",
    "debugSettings.indexSyncRoomsMissing": "Boşluklu odalar",
    "debugSettings.indexSyncRequestsReceived": "Alınan istekler",
    "debugSettings.indexSyncChunks": "Parçalar",
    "debugSettings.indexSyncMerged": "Birleştirilen girdiler",
    "debugSettings.indexSyncRedactions": "Eşitlenen silmeler",
    "debugSettings.displayEveryMatrixTimelineEventIn":
        "Her Matrix zaman çizelgesi olayını sohbet kaydında göster.",
    "debugSettings.ignoreCodecSupport": "Bildirilen codec desteğini yoksay",
    "debugSettings.ignoreCodecSupportHint":
        "Başkaları çözemeyeceklerini söylese bile seçilen codec'i gönder ve bu cihazın listelediği her codec'i kabul et (bozuk diye engellenenler dahil). Test için, ör. Linux'ta HEVC.",
    "debugSettings.h264ProfileFix": "GPU H.264 profil düzeltmesi",
    "debugSettings.h264ProfileFixHint":
        "Sunucu Chromium'un yazılımla kodladığı Constrained Baseline ile yanıt verse bile aramalar GPU H.264 kodlayıcısını kullanır. Bir aramanın bunsuz hangi kodlayıcıyı aldığını görmek için kapat. Windows masaüstünde Chromium bayrağı yeniden başlatmadan sonra değişir.",
    "debugSettings.voiceProcessing": "Ses işleme",
    "debugSettings.pauseGate": "Duraklama kapısı",
    "debugSettings.pauseGateHint":
        "Gürültü gidermeden sonra duraklamalardan 20 dB daha fazla alır. Varsayılan olarak kapalı; sessiz kelime başlarını kırpabilir.",
    "debugSettings.noiseAttenuationLimit": "Gürültü giderme sınırı: {value} dB",
    "debugSettings.noiseAttenuationLimitHint":
        "Gürültü filtresinin (DeepFilterNet3 veya DPDFNet) sinyalin herhangi bir kısmından alabileceği en fazla miktar (varsayılan {value}). 100 sınırsız.",
    "debugSettings.soundboardInterval": "Ses panosu aralığı: {value} ms",
    "debugSettings.soundboardIntervalHint":
        "Bir kişinin ses panosu sesleri arasındaki en kısa boşluk. Daha hızlı gelen başkalarının sesleri yoksayılır (varsayılan 250).",
    "debugSettings.syncStatus": "Eşitleme Durumu",
    "debugSettings.clientLogs": "İstemci günlükleri",
    "debugSettings.clientLogsHint":
        "Uygulamanın başladığından beri günlüğe kaydettiği her şey, belirteçler, şifreler ve anahtarlar çıkarılmış. Hata bildirirken bunu gönder.",
    "debugSettings.copyLogs": "Günlükleri kopyala",
    "debugSettings.saveLogs": "Günlükleri kaydet",
    "debugSettings.clientLogsCopyFailed": "Günlükler kopyalanamadı",
    "debugSettings.clientLogsSaveFailed": "Günlükler kaydedilemedi",
    "debugSettings.webViewDebugging": "WebView hata ayıklama",
    "debugSettings.webViewDebuggingHint":
        "USB ile bağlı bir bilgisayarın uygulamayı chrome://inspect adresinde incelemesine izin verir. Sen kapatana kadar yeniden başlatmalar arasında açık kalır.",
    "debugSettings.syncLog": "Eşitleme günlüğü",
    "debugSettings.syncLogEmpty":
        "Henüz günlük yok. Yeniden başlatmalar, başarısız istekler ve zaman çizelgesi sıfırlamaları burada görünür.",
    "debugSettings.refresh": "Yenile",
    "debugSettings.copied": "Kopyalandı",
    "debugSettings.startupTiming": "Başlangıç zamanlaması",
    "debugSettings.startupTimingHint":
        "Sayfa yüklemesinden her başlangıç adımına kadar süre. Paylaşmak için kopyala.",
    "debugSettings.startupTimingEmpty": "Henüz başlangıç adımı kaydedilmedi.",
    "debugSettings.startupTimingRow": "+{dt} ms ({at} ms anında)",
    "debugSettings.copyTiming": "Zamanlamayı kopyala",
    "debugSettings.useSlidingSync": "Kayan eşitleme kullan",
    "debugSettings.experimentalLoadsRoomsInAGrowing":
        "Deneysel. Odaları büyüyen bir pencerede yükler. Uygulamak için uygulamayı yeniden yükler.",
    "debugSettings.pushStatus": "İtme Durumu",
    "debugSettings.lastError": "Son hata: {lastError}",
    "debugSettings.runDiagnostics": "Tanılama çalıştır",
    "debugSettings.homeserverPushers": "Ana sunucu göndericileri",
    "debugSettings.theHomeserverHasNoPushersRegistered":
        "Ana sunucuda bu hesap için kayıtlı gönderici yok.",
    "debugSettings.aPusherMatchesTheConfiguredGateway":
        "Bir gönderici yapılandırılmış ağ geçidi URL'siyle eşleşiyor.",
    "debugSettings.noPusherMatchesTheConfiguredGateway":
        "Hiçbir gönderici yapılandırılmış ağ geçidi URL'siyle eşleşmiyor.",
    "debugSettings.appId": "app_id: {app_id}",
    "debugSettings.none": "(yok)",
    "debugSettings.url": "url: {value}",
    "debugSettings.pushkey": "pushkey: {pushkeyPreview}",
    "debugSettings.webPushPwa": "Web Push (PWA)",
    "debugSettings.missing": "(eksik)",
    "debugSettings.vapidKey": "VAPID anahtarı: {value}",
    "debugSettings.permission": "izin: {permission}",
    "debugSettings.subscription": "abonelik: {value}",
    "debugSettings.notFound": "bulunamadı",
    "debugSettings.homeserverPusher": "ana sunucu göndericisi: {value}",
    "debugSettings.error": "hata: {error}",
    "debugSettings.gatewaySygnalFirebase": "Ağ geçidi (Sygnal / Firebase)",
    "debugSettings.gatewayReachable": "Ağ geçidine ulaşılabiliyor",
    "debugSettings.gatewayNotReachable": "Ağ geçidine ulaşılamıyor",
    "debugSettings.nativeSessionPushEnrichment":
        "Yerel oturum (itme zenginleştirme)",
    "debugSettings.homeserver": "ana sunucu: {value}",
    "debugSettings.user": "kullanıcı: {value}",
    "debugSettings.device": "cihaz: {value}",
    "debugSettings.accessToken": "erişim belirteci: {value}",
    "debugSettings.hideMessageText": "mesaj metnini gizle: {value}",
    "debugSettings.notificationRulesServer": "Bildirim kuralları (sunucu)",
    "debugSettings.syncMode": "Eşitleme modu",
    "debugSettings.slidingSyncMsc4186": "Kayan eşitleme (MSC4186)",
    "debugSettings.classicSyncV2": "Klasik /sync (v2)",
    "debugSettings.syncState": "Eşitleme durumu",
    "debugSettings.fallback": "Yedek",
    "debugSettings.slidingSyncEndpoint": "Kayan eşitleme uç noktası",
    "debugSettings.joinedRoomsLoaded": "Yüklenen katılımlı odalar",
    "debugSettings.roomListWindow": "Oda listesi penceresi",
    "debugSettings.of": "{total} içinden {requested}",
    "debugSettings.platform": "Platform",
    "debugSettings.nativeCapacitor": "Yerel (Capacitor)",
    "debugSettings.pushEnabledInBuild": "Derlemede itme açık",
    "debugSettings.yes": "Evet",
    "debugSettings.no": "Hayır",
    "debugSettings.hideUpdatePrompts": "Güncelleme istemlerini gizle",
    "debugSettings.hideUpdatePromptsHint":
        "Güncelleme çubuğunu ve bildirimini durdurur. Güncellemeler yine denetlenir ve otomatik güncellemeler açıksa yine kendiliğinden yüklenir.",
    "debugSettings.gatewayUrl": "Ağ geçidi URL'si",
    "debugSettings.appId2": "Uygulama kimliği",
    "debugSettings.notificationPermission": "Bildirim izni",
    "debugSettings.fcmToken": "FCM belirteci",
    "debugSettings.pushProvider": "İtme sağlayıcısı",
    "debugSettings.unifiedPushDistributor": "UnifiedPush dağıtıcısı",
    "debugSettings.unifiedPushEndpoint": "UnifiedPush uç noktası",
    "debugSettings.unifiedPushGateway": "UnifiedPush ağ geçidi",
    "debugSettings.pusherRegisteredThisSession":
        "Bu oturumda kayıtlı gönderici",
    "debugSettings.failedToFetchPushersFromHomeserver":
        "Göndericiler ana sunucudan alınamadı.",
    "debugSettings.set": "ayarlandı",
    "debugSettings.active": "etkin",
    "debugSettings.allNotificationsMasterRule": "Tüm bildirimler (ana kural)",
    // src/lib/components/ui/EmojiPicker.svelte
    "emojiPicker.searchEmoji": "Emoji ara…",
    "emojiPicker.searchEmoji2": "Emoji ara",
    "emojiPicker.myEmojis": "Emojilerim",
    "emojiPicker.custom": "Özel",
    "emojiPicker.standard": "Alan üyeleri tarafından görülebilir",
    "emojiPicker.myEmojis2": "Emojilerim",
    "emojiPicker.recentlyUsed": "Son Kullanılanlar",
    // src/lib/components/ui/ErrorToasts.svelte
    "errorToasts.dismiss": "Kapat",
    // src/lib/components/settings/ExtendedProfileDebug.svelte
    "extendedProfileDebug.extendedProfile": "Genişletilmiş profil",
    "extendedProfileDebug.fetchFromServer": "Sunucudan al",
    "extendedProfileDebug.thisServerDoesNotSupportExtended":
        "Bu sunucu genişletilmiş profilleri desteklemiyor.",
    "extendedProfileDebug.noneOrTheServerRefused": "yok veya sunucu reddetti",
    "extendedProfileDebug.presenceGetPresenceStraightFromThe":
        "Durum (GET /presence, doğrudan sunucudan): {value}",
    "extendedProfileDebug.notAdvertisedNoRestrictions":
        "duyurulmamış (kısıtlama yok)",
    "extendedProfileDebug.serverRulesForFieldsMProfile":
        "Alanlar için sunucu kuralları (m.profile_fields): {value}",
    "extendedProfileDebug.failedToFetchTheProfile": "Profil alınamadı",
    "extendedProfileDebug.couldNotCopyToClipboard": "Panoya kopyalanamadı",
    // src/lib/components/messages/ForwardMessageDialog.svelte
    "forwardMessageDialog.forwardMessage": "Mesajı ilet",
    "forwardMessageDialog.searchRooms": "Odalarda ara",
    "forwardMessageDialog.noJoinedRoomsFound": "Katılımlı oda bulunamadı",
    "forwardMessageDialog.forwarding": "İletiliyor…",
    "forwardMessageDialog.forward": "İleri",
    "forwardMessageDialog.failedToForwardMessage": "Mesaj iletilemedi",
    // src/lib/components/settings/GeneralSettings.svelte
    "generalSettings.desktop": "Masaüstü",
    "proxySettings.network": "Ağ",
    "proxySettings.proxy": "Vekil sunucu",
    "proxySettings.modeSystem": "Sistem ayarlarını kullan",
    "proxySettings.modeDirect": "Vekil sunucu yok",
    "proxySettings.modeManual": "Elle",
    "proxySettings.modePac": "Otomatik yapılandırma (PAC)",
    "proxySettings.launchFlagsInUse": "Kullanımdaki başlatma bayrakları:",
    "proxySettings.server": "Vekil sunucu",
    "proxySettings.serverHint":
        "Barındırıcı ve bağlantı noktasıyla socks5://, socks4://, http:// veya https://. Tor genellikle socks5://127.0.0.1:9050.",
    "proxySettings.bypass": "Vekil sunucuyu şunun için kullanma",
    "proxySettings.pacUrl": "PAC dosyası URL'si",
    "proxySettings.calls": "Aramalar",
    "proxySettings.callsDefault":
        "Varsayılan (UDP doğrudan, TCP vekil sunucu üzerinden)",
    "proxySettings.callsDirect": "Arama sunucularına doğrudan bağlan",
    "proxySettings.callsProxy": "Yalnızca vekil sunucu üzerinden",
    "proxySettings.callsDefaultHint":
        "Vekil sunucu üzerinden UDP yok, bu yüzden arama sesi normalde doğrudan gider ve yalnızca arama TCP'ye düşmek zorunda kaldığında vekil sunucu üzerinden gider.",
    "proxySettings.callsDirectHint":
        "Tüm arama vekil sunucuyu atlar: katılma, arama sunucusuna bağlantı ve UDP veya TCP üzerinden ses ve video. Diğer her şey yine vekil sunucuyu kullanır. Arama sunucuları IP adresini görür.",
    "proxySettings.callsProxyHint":
        "Doğrudan bağlantı yok ve arama sunucuları IP adresini hiç görmez: aramalar TCP veya TLS üzerinden vekil sunucu üzerinden arama sunucusunun TURN rölelerine gider. Sunucu TURN rölesi sunmuyorsa aramalar bağlanmaz. Daha fazla gecikme bekle.",
    "proxySettings.callsDirectUnavailable":
        "Aramalar sistem vekil sunucu ayarlarını atlayamaz. Bunun çalışması için vekil sunucuyu burada ayarla (Elle veya PAC).",
    "proxySettings.callsDirectUnavailableManual":
        "Aramalar sistem vekil sunucu ayarlarını atlayamaz. Bunun çalışması için vekil sunucuyu burada ayarla (Elle).",
    "proxySettings.androidBackgroundHint":
        "Bildirimler ve hızlı yanıtlar WebView dışında alınır ve yalnızca socks5:// veya http:// vekil sunucuları üzerinden çalışır.",
    "proxySettings.unsupported":
        "Bu Android System WebView sürümü vekil sunucu ayarlayamaz. Play Store'dan güncelle.",
    "proxySettings.callsDirectAddresses": "Doğrudan gönderildi:",
    "proxySettings.save": "Kaydet",
    "proxySettings.saved": "Kaydedildi",
    "proxySettings.applyFailed": "Uygulanamadı: {error}",
    "generalSettings.minimiseToTrayOnClose": "Kapatınca tepsiye küçült",
    "generalSettings.keepQuarkRunningInTheSystem":
        "Pencereyi kapatınca çıkmak yerine Quark'ı sistem tepsisinde çalışır durumda tut. Yeniden açmak veya çıkmak için tepsi simgesini kullan.",
    "generalSettings.runAtStartup": "Açılışta çalıştır",
    "generalSettings.startQuarkWhenYouLogIn":
        "Bilgisayarına giriş yaptığında Quark'ı başlat.",
    "generalSettings.runAtStartupFailed": "Sistemin buna izin vermedi.",
    "generalSettings.startMinimized": "Tepsiye küçültülmüş başlat",
    "generalSettings.startMinimizedDesc":
        "Girişte Quark başladığında sistem tepsisinde aç.",
    "generalSettings.noGeneralSettingsAreAvailableOn":
        "Bu platformda genel ayar yok.",
    // src/lib/components/settings/RichPresenceSettings.svelte
    "richPresence.heading": "Zengin durum",
    "richPresence.share": "Ne yaptığını paylaş",
    "richPresence.shareHint":
        "Bu bilgisayardaki uygulamaların profilinde ne oynadığını veya dinlediğini göstermesine izin ver. Her uygulama varsayılan olarak izinlidir; istemediklerini aşağıda kapat.",
    "richPresence.arrpc": "Discord Rich Presence kullanan uygulamalar",
    "richPresence.arrpcHint":
        "Discord'a bildiren uygulamaları da kabul et. Discord çalışıyorsa uygulamalar genellikle önce ona bildirir, bu yüzden bu en iyi Discord kapalıyken çalışır.",
    "richPresence.scan": "Oyunları algıla",
    "richPresence.scanHint":
        "Bu bilgisayarda çalışan oyunları ara, böylece hiçbir şey bildirmeyenler de görünür. Bu, çalışan programların listesini birkaç saniyede bir okur.",
    "richPresence.scanNeedsPermission":
        "Flatpak korumalı alanı diğer programları göremez. Quark'ın oyunları araması için bu komutu çalıştır, sonra Quark'ı yeniden başlat:",
    "richPresence.scanGrantCommand":
        "flatpak override --user --talk-name=org.freedesktop.Flatpak com.fatihertem.quark",
    "richPresence.scanFailed": "Oyunlar aranamadı: {error}",
    "richPresence.media": "Medya oynatmayı bildir",
    "richPresence.mediaHint":
        "Bu bilgisayardaki bir medya oynatıcının çaldığı şarkıyı veya videoyu sistemin şimdi çalan bilgisinden göster. Bu açıldıktan sonra her oynatıcı varsayılan olarak izinlidir; istemediklerini aşağıda kapat.",
    "richPresence.mediaFailed": "Medya oynatma okunamadı: {error}",
    "richPresence.socket": "Ayrıca {path} üzerinde dinleniyor.",
    "richPresence.arrpcNeedsShare": "Önce paylaşımı aç.",
    "richPresence.listening":
        "{port} bağlantı noktasındaki uygulamalar dinleniyor.",
    "richPresence.listenFailed": "Dinlemeye başlanamadı: {error}",
    "richPresence.arrpcFailed": "arRPC başlatılamadı: {error}",
    "richPresence.hostNeedsPermission":
        "Flatpak korumalı alanı diğer programları denetleyemez. Quark'ın bunu yapması için bu komutu çalıştır, sonra Quark'ı yeniden başlat:",
    "richPresence.fake": "Discord çalışıyormuş gibi yap",
    "richPresence.fakeHint":
        "Bazı uygulamalar Discord adlı bir işlem çalışmadıkça Rich Presence göndermeyi reddeder. Bu, yalnızca Discord'un kendisi çalışmıyorken boşta bir tane başlatır.",
    "richPresence.fakeFailed": "Başlatılamadı: {error}",
    "richPresence.discordFirst":
        "Discord Quark'tan önce başladı, bu yüzden uygulamalar Discord'a bildiriyor ve Quark onları görmüyor.",
    "richPresence.restartDiscord": "Discord'u yeniden başlat",
    "richPresence.restartDiscordTitle": "Discord yeniden başlatılsın mı?",
    "richPresence.restartDiscordBody":
        "Discord kapanıp yeniden açılacak, bu da içinde olduğun herhangi bir aramayı veya yayını bitirir. Quark ilk sırayı alır, böylece uygulamalar ona bildirir ve Quark bildirdiklerini Discord'a iletir.",
    "richPresence.restartDiscordFailed":
        "Discord yeniden başlatılamadı: {error}",
    "richPresence.autoRestart": "Discord'u otomatik yeniden başlat",
    "richPresence.autoRestartHint":
        "Quark başladığında ve Discord ondan önce zaten çalışıyorsa uygulamaların Quark'a bildirmesi için Discord'u kapatıp yeniden aç. Bu, içinde olduğun herhangi bir aramayı veya yayını bitirir. Quark her başladığında bir kez olur.",
    "richPresence.publishFailed": "Profilin güncellenemedi.",
    "richPresence.gameList": "Oyun listesi: {count} oyun, {when} güncellendi",
    "richPresence.gameListDownloading": "Oyun listesi Discord'dan indiriliyor…",
    "richPresence.gameListFailed": "Oyun listesi indirilemedi: {error}",
    "richPresence.addedGames": "Kayıtlı oyunlar",
    "richPresence.addedGamesHint":
        'Çalışırken bulunan oyunlar, uygulamalar ve medya oynatıcılar, ve kendi eklediğin programlar. Her biri profilinde varsayılan olarak izinlidir; istemediklerini kapat. Oyunlar yalnızca "Oyunları algıla" açıkken, medya oynatıcılar yalnızca "Medya oynatmayı bildir" açıkken bulunur.',
    "richPresence.addGame": "Oyun ekle",
    "richPresence.pickProgram": "Çalışan bir program seç",
    "richPresence.searchPrograms": "Çalışan programlarda ara",
    "richPresence.noPrograms": "Çalışan program bulunamadı.",
    "richPresence.gameName": "Profilinde görünen ad",
    "richPresence.refreshPrograms": "Yenile",
    "richPresence.lastPlayed": "Son oynanma {when}",
    "richPresence.neverPlayed": "Henüz oynanmadı",
    "richPresence.apps": "Uygulamalar",
    "richPresence.noApps":
        "Henüz hiçbir uygulama bir şey bildirmedi. Bildiren uygulamalar burada görünür, kapatmadıkça izinlidir.",
    "richPresence.allowApp": "{name} uygulamasına izin ver",
    "richPresence.forgetApp": "{name} uygulamasını unut",
    "richPresence.forget": "Unut",
    "richPresence.viaDiscord": "Oyun veya Discord Rich Presence",
    "richPresence.viaMatrix": "Matrix uygulaması",
    "richPresence.viaScan": "İşlem taraması",
    "richPresence.viaRpc": "Discord Rich Presence",
    "richPresence.viaMedia": "Medya oynatıcı",
    "richPresence.viaPlugin": "Eklenti",
    "richPresence.blocked": "Engellendi",
    "richPresence.allowed": "İzin verildi",
    // src/lib/components/ui/RichPresenceCard.svelte
    "richPresenceCard.playing": "{name} oynanıyor",
    "richPresence.sharingTitle": "Profilinde gösteriliyor",
    "richPresenceCard.listening": "{name} dinleniyor",
    "richPresenceCard.elapsed": "{time} geçti",
    "richPresenceCard.remaining": "{time} kaldı",
    "richPresenceCard.openLinkTitle": "Bu bağlantı açılsın mı?",
    "richPresenceCard.openLinkBody":
        "{name} bu adresi tarayıcında açmak istiyor:",
    "richPresenceCard.openidWarning":
        "Bu bağlantı Matrix hesabın için bir OpenID belirteci de taşır. Site bunu Matrix kimliğini ve ana sunucunu öğrenmek için kullanabilir ve IP adresini görür.",
    "richPresenceCard.open": "Aç",
    "richPresenceCard.openFailed": "OpenID belirteci alınamadı.",
    // src/lib/components/ui/GifPicker.svelte
    "favourites.locked":
        "Favoriler bu cihazda kilitli. Değiştirmeden önce kilidini aç.",
    "favourites.saveFailed":
        "Favorilerin kaydedilemedi. Değişikliğin geri alındı.",
    "favourites.lockedHint":
        "Favoriler bu cihazda kilitli. Onları görmek ve değiştirmek için kurtarma anahtarını gir veya bu cihazı doğrula.",
    "favourites.unlock": "Kilidini aç",
    "privateData.locked":
        "Özel veriler bu cihazda kilitli. Önce şifrelemeyi aç.",
    "privateData.keySaveFailed":
        "Özel veri anahtarı hesabının gizli depolamasına kaydedilemedi. Bir sonraki kilidini açışında yeniden denenecek.",
    "privateData.unlockToEncrypt":
        "Favori GIF'lerini şifrelemek için önce bu cihazın onaylanması gerekir, böylece diğer cihazların onları okuyabilir. Kurtarma anahtarını kullan veya bu cihazı başka birinden onayla.",
    "privateData.unlockToDecrypt":
        "Favori GIF'lerin şifreli. Bu cihazda okumak için anahtarı diğer cihazlarından birinden al veya kurtarma anahtarını gir.",
    "settingsSearch.encryptFavouriteGifs": "Favori GIF'lerini şifrele",
    "privateData.toggleLabel": "Favori GIF'lerini şifrele",
    "privateData.toggleHelp":
        "Favori GIF'lerini ana sunucudan gizler. Diğer cihazların onları okuması için kurtarma anahtarın veya doğrulanmış bir oturum gerekir ve eski Quark sürümleri onları görmez.",
    "privateData.offWarning":
        "Bunu kapatmak favori GIF'lerini ana sunucu tarafından tekrar okunabilir yapar.",
    "privateData.turnOff": "Şifrelemeyi kapat",
    "privateData.enableFailed":
        "Favori GIF'lerin şifrelenemedi. Hiçbir şey değişmedi.",
    "privateData.disableFailed":
        "Favori GIF'leri için şifreleme kapatılamadı. Hiçbir şey değişmedi.",
    "gifPicker.searchFavourites": "Favorilerde ara…",
    "gifPicker.searchKlipy": "KLIPY'de ara…",
    "gifPicker.searchFavourites2": "Favorilerde ara",
    "gifPicker.searchGifs": "GIF ara",
    "gifPicker.gifResults": "GIF sonuçları",
    "gifPicker.noFavouriteGifsYetStarA":
        "Henüz favori GIF yok. Buraya kaydetmek için bir GIF'i yıldızla.",
    "gifPicker.favourites": "Favoriler",
    "gifPicker.gifTagged": "GIF etiketleri {join}",
    "gifPicker.favouriteGif": "Favori GIF {value}",
    "gifPicker.editTags": "Etiketleri düzenle",
    "gifPicker.catFunny": "kedi, komik",
    "gifPicker.commaSeparatedEnterToSave":
        "Virgülle ayrılmış · Kaydetmek için Enter",
    "gifPicker.trending": "Popüler",
    "gifPicker.gifResult": "GIF sonucu {value}",
    "gifPicker.favourite": "Favori",
    "gifPicker.poweredByKlipy": "KLIPY ile desteklenir",
    // src/lib/components/layout/ImagePackEditor.svelte
    "imagePackEditor.addImage": "Resim ekle",
    "imagePackEditor.newPack": "Yeni paket",
    "imagePackEditor.packName": "Paket adı",
    "imagePackEditor.shortcode": "kısa kod",
    "imagePackEditor.useAsEmoji": "Emoji olarak kullan",
    "imagePackEditor.useAsSticker": "Çıkartma olarak kullan",
    "imagePackEditor.inheritedFrom": "{sourceName} kaynağından devralındı",
    "imagePackEditor.sticker": "Çıkartma",
    "imagePackEditor.removeImage": "Resmi kaldır",
    "imagePackEditor.noCustomImages": "Özel resim yok",
    "imagePackEditor.emotes": "{value} İfadeler",
    "imagePackEditor.room": "Oda",
    "imagePackEditor.chooseAtLeastOneUsage": "En az bir kullanım seç.",
    "imagePackEditor.enterAPackName": "Bir paket adı gir.",
    "imagePackEditor.uploadFailed": "Yükleme Başarısız",
    "imagePackEditor.failedToUpdateUsage": "Kullanım güncellenemedi",
    "imagePackEditor.failedToRemoveImage": "Resim kaldırılamadı",
    "imagePackEditor.failedToUpdatePack": "Paket güncellenemedi",
    "imagePackEditor.addToMine": "Benimkine ekle",
    "imagePackEditor.addAllToMyPack":
        "Bu paketteki her resmi kendi paketine kopyala",
    "imagePackEditor.addImageToMyPack": "Bu resmi kendi paketine kopyala",
    "imagePackEditor.addedToYourPack":
        "{count, plural, one {Paketine # resim eklendi.} other {Paketine # resim eklendi.}}",
    "imagePackEditor.alreadyInYourPack": "Zaten paketinde.",
    "imagePackEditor.editDetails": "Ayrıntıları düzenle",
    "imagePackEditor.deletePack": "Paketi sil",
    "imagePackEditor.confirmDeletePack":
        '"{name}" paketi ve tüm resimleri silinsin mi?',
    "imagePackEditor.useInAllRooms": "Tüm odalarımda kullan",
    "imagePackEditor.useInAllRoomsHint":
        "Emoji ve çıkartmaları sohbet ettiğin her yerde görünür.",
    "imagePackEditor.attribution": "Katkı: {value}",
    "imagePackEditor.attributionPlaceholder": "Katkı / atıf (isteğe bağlı)",
    "imagePackEditor.uploadPackAvatar": "Paket simgesi yükle",
    "imagePackEditor.removePackAvatar": "Simgeyi kaldır",
    "imagePackEditor.avatarReady": "Simge yüklendi, uygulamak için kaydet.",
    "sharedPackSettings.yourPackDetails": "Paket ayrıntıların",
    "sharedPackSettings.enabledEverywhere": "Tüm odalarda etkin paketler",
    "sharedPackSettings.enabledEverywhereHint":
        "İçinde olduğun odaların paketleri, yalnızca sahibi olan odada değil her odada kullanılabilir.",
    "sharedPackSettings.availableInYourRooms": "Odalarındaki paketler",
    "sharedPackSettings.searchPacks": "Paketlerde ara",
    "sharedPackSettings.noPacksFound": "Paket bulunamadı",
    "sharedPackSettings.noneEnabled": "Tüm odalarda etkin paket yok",
    "sharedPackSettings.enable": "Her yerde kullan",
    "sharedPackSettings.disable": "Her yerde kullanmayı durdur",
    "sharedPackSettings.remove": "Kaldır",
    "sharedPackSettings.unavailable":
        "Kullanılamaz: artık {room} odasında değilsin veya paket kaldırıldı",
    "sharedPackSettings.packSummary":
        "{room}, {count, plural, one {# resim} other {# resim}}",
    "sharedPackSettings.failedToSave": "Kaydedilemedi",
    // src/lib/components/layout/InboxPanel.svelte
    "inboxPanel.inbox": "Gelen kutusu",
    "inboxPanel.noPendingInvites": "Bekleyen davet yok",
    "inboxPanel.roomInvitesWillAppearHere": "Oda davetleri burada görünür.",
    "inboxPanel.pendingInvites": "Bekleyen davetler: {length}",
    "inboxPanel.invitedBy": "{sender} tarafından davet edildi",
    "inboxPanel.ignore": "Yoksay",
    "inboxPanel.accept": "Kabul Et",
    "inboxPanel.pendingJoinRequests": "Bekleyen katılma istekleri: {length}",
    "inboxPanel.youAskedToJoinWaitingFor":
        "Katılmayı istedin - birinin seni alması bekleniyor.",
    "inboxPanel.cancelRequest": "İsteği iptal et",
    "inboxPanel.failedToAcceptInvite": "Davet kabul edilemedi",
    "inboxPanel.failedToRejectInvite": "Daveti reddetme başarısız oldu",
    "inboxPanel.failedToCancelJoinRequest": "Katılma isteği iptal edilemedi",
    // src/lib/components/layout/IncomingCallCard.svelte
    "incomingCallCard.incomingCall": "Gelen arama",
    "incomingCallCard.declineCallFrom": "{name} aramasını reddet",
    "incomingCallCard.accept": "Kabul Et",
    "incomingCallCard.acceptCallFrom": "{name} aramasını kabul et",
    "incomingCallCard.unknown": "Bilinmeyen",
    // src/lib/components/layout/InvitePanel.svelte
    "invitePanel.invitePeopleTo": "Kişileri davet et:",
    "invitePanel.invited": "Davet Edildi",
    "invitePanel.failed": "Başarısız",
    "invitePanel.inviting": "Davet ediliyor...",
    "invitePanel.invite": "Davet et",
    "invitePanel.invite2": "{length} davet et",
    "invitePanel.couldNotSendTheInvite": "Davet gönderilemedi",
    "invitePanel.thisRoom": "bu oda",
    "invitePanel.thisSpace": "bu alan",
    // src/lib/components/layout/JoinConsentDialog.svelte
    "joinConsentDialog.joinThisRoom": "Bu odaya katıl?",
    "joinConsentDialog.youClickedALinkTo": "Şu bağlantıya tıkladın:",
    "joinConsentDialog.joiningSharesYourMatrixIdWith":
        ". Katılmak Matrix kimliğini odadaki herkesle paylaşır ve seni oda listene ekler.",
    "joinConsentDialog.thisOpensRoom": "Bu şu odayı açar:",
    "joinConsentDialog.warningThisLinkPointsAtA":
        "Uyarı: bu bağlantı, çözümlendiği odadan farklı bir sunucuya işaret ediyor. Yalnızca gönderene güveniyorsan devam et.",
    "joinConsentDialog.joinRoom": "Odaya katıl",
    // src/lib/components/ui/Lightbox.svelte
    "lightbox.closeViewer": "{mediaNoun} görüntüleyiciyi kapat",
    "lightbox.viewer": "{MediaNoun} görüntüleyici{value}",
    "lightbox.jumpToMessage": "Mesaja git",
    "lightbox.download": "İndir",
    "lightbox.previous": "Önceki",
    "lightbox.previous2": "Önceki {mediaNoun}",
    "lightbox.next": "İleri",
    "lightbox.next2": "Sonraki {mediaNoun}",
    "lightbox.couldNotLoadThisVideoUse":
        "Bu video yüklenemedi. Bunun yerine kaydetmek için İndir'i kullan.",
    "lightbox.video": "Video",
    "lightbox.image": "Resim",
    "lightbox.videoNoun": "Video",
    "lightbox.imageNoun": "Resim",
    "lightbox.zoomIn": "Yakınlaştır",
    "lightbox.zoomOut": "Uzaklaştır",
    "lightbox.zoomReset": "Yakınlaştırmayı sıfırla",
    "lightbox.fitToScreen": "Ekrana sığdır",
    "lightbox.actualSize": "Gerçek boyut",
    "messagesMediaSettings.fitImagesToScreen": "Resimleri ekrana sığdır",
    "messagesMediaSettings.fitImagesToScreenDescription":
        "Resim görüntüleyicide ekrandan küçük resimleri doldurmak için büyüt. Görüntüleyicinin sığdır düğmesi baktığın resim için bunu değiştirir.",
    // src/lib/components/messages/LinkPreview.svelte
    "linkPreview.youtubeVideo": "YouTube videosu",
    "linkPreview.xTwitter": "X / Twitter",
    "linkPreview.loadingItContactsTheSiteHosting":
        "Yüklemek onu barındıran siteyle bağlantı kurar, bu da IP adresini açığa çıkarır",
    "linkPreview.loadPreviewMedia": "Önizleme medyasını yükle",
    "linkPreview.playVideo": "Videoyu oynat",
    "linkPreview.replyingTo": "Yanıtlanan",
    "linkPreview.showMore": "Daha fazla göster",
    "linkPreview.showLess": "Daha az göster",
    "linkPreview.translatedFrom": "{language} dilinden çevrildi",
    "linkPreview.showOriginal": "Özgün metni göster",
    "linkPreview.showTranslation": "Çeviriyi göster",
    "linkPreview.pollVotes":
        "{count, plural, one {{votes} oy} other {{votes} oy}}",
    "linkPreview.pollFinal": "Son sonuçlar",
    "linkPreview.pollEnds": "{date} tarihinde bitiyor",
    "linkPreview.quoteUnavailable": "Bu gönderi kullanılamıyor.",
    "linkPreview.communityNote": "Okuyucular bağlam ekledi",
    "linkPreview.repostCount":
        "{count, plural, one {# yeniden paylaşım} other {# yeniden paylaşım}}",
    "linkPreview.likeCount": "{count, plural, one {# beğeni} other {# beğeni}}",
    // src/lib/components/layout/LiveLocationBanner.svelte
    "liveLocationBanner.openMap": "Haritayı aç",
    "liveLocationBanner.sharingLiveLocation": "Canlı konum paylaşılıyor",
    "liveLocationBanner.lastUpdatedAt":
        " · son güncelleme {timeOnly} ({updatedAgoLabel})",
    "liveLocationBanner.map": "Harita",
    "liveLocationBanner.isSharingLiveLocation":
        "{getMemberName} canlı konum paylaşıyor",
    "liveLocationBanner.peopleSharingLiveLocation":
        "{length} kişi canlı konum paylaşıyor",
    "liveLocationBanner.viewMap": "Haritayı görüntüle",
    // src/lib/components/layout/LiveLocationMapView.svelte
    "liveLocationMapView.back": "Geri",
    "liveLocationMapView.liveLocation": "Canlı konum",
    "liveLocationMapView.recenter": "Ortala",
    "liveLocationMapView.waitingForALocationFix": "Konum alınması bekleniyor…",
    "liveLocationMapView.sharingLiveLocation": "Canlı konum paylaşılıyor",
    "liveLocationMapView.lastUpdatedAt":
        "son güncelleme {timeOnly} ({updatedAgoLabel})",
    "liveLocationMapView.osm": "OSM",
    "liveLocationMapView.noActiveLiveSharesInThis":
        "Bu odada etkin canlı paylaşım yok.",
    "liveLocationMapView.you": "Sen",
    // src/lib/components/messages/LocationBody.svelte
    "locationBody.openstreetmap": "OpenStreetMap",
    "locationBody.googleMaps": "Google Maps",
    // src/lib/components/layout/LoginView.svelte
    "loginView.signIn": "Giriş Yap",
    "loginView.register": "Kaydolun",
    "loginView.quark": "Quark - {value}",
    "loginView.addAnAccount": "Hesap ekle",
    "loginView.welcomeBack": "Tekrar hoş geldin!",
    "loginView.signInWithAnotherMatrixAccount":
        "Başka bir Matrix hesabıyla oturum aç",
    "loginView.signInToYourMatrixAccount": "Matrix hesabına oturum aç",
    "loginView.createAnAccount": "Hesap oluştur",
    "loginView.registerOnAMatrixHomeserver": "Bir Matrix ana sunucusuna kaydol",
    "loginView.homeserver": "Ana sunucu",
    "loginView.username": "Kullanıcı Adı",
    "loginView.password": "Şifre",
    "loginView.registrationToken": "Kayıt anahtarı",
    "loginView.ifRequired": "(gerekliyse)",
    "loginView.leaveBlankIfNotRequired": "Gerekli değilse boş bırak",
    "loginView.useSlidingSync": "Kayan eşitleme kullan",
    "loginView.fasterStartupOnServersThatSupport":
        "Destekleyen sunucularda daha hızlı başlangıç.",
    "loginView.pleaseWait": "Lütfen bekle…",
    "loginView.logIn": "Oturum Aç",
    "loginView.createAccount": "Hesap oluştur",
    "loginView.donTHaveAnAccount": "Hesabın yok mu?",
    "loginView.alreadyHaveAnAccount": "Zaten bir hesabın var mı?",
    "loginView.signIn2": "Giriş Yap",
    "loginView.backTo": "← {activeUserId} hesabına dön",
    "loginView.orContinueAs": "Veya şu hesapla devam et:",
    "loginView.yourCredentialsAreSentDirectlyTo":
        "Kimlik bilgilerin doğrudan ana sunucuna gönderilir ve bu uygulama tarafından cihazının ötesinde saklanmaz.",
    "loginView.loggingIn": "Oturum açılıyor…",
    "loginView.loginFailedCheckYourCredentials":
        "Oturum açma başarısız. Kimlik bilgilerini kontrol et.",
    "loginView.creatingAccount": "Hesap oluşturuluyor…",
    "loginView.registrationFailed": "Kayıt başarısız.",
    "loginView.or": "veya",
    "loginView.continueWithSso": "SSO ile devam et",
    "loginView.continueWith": "{name} ile devam et",
    "loginView.redirectingToSso": "Oturum açma sağlayıcına yönlendiriliyorsun…",
    "loginView.finishSsoInBrowser":
        "Oturum açmayı tarayıcında tamamla, sonra buraya dön.",
    "loginView.ssoCouldNotBeVerified":
        "Tek oturum açma doğrulanamadı. Lütfen tekrar dene.",
    "loginView.ssoFailed": "Tek oturum açma başarısız.",
    "loginView.continue": "Devam Et",
    "loginView.signInOnProviderPage":
        "Ana sunucunun kendi sayfasında oturum açacaksın, sonra buraya döneceksin.",
    "loginView.oauthCancelled": "Oturum açma iptal edildi.",
    "loginView.oauthDenied":
        "Oturum açma sağlayıcısı isteği reddetti: {reason}",
    "loginView.oauthCouldNotBeVerified":
        "Oturum açma doğrulanamadı. Lütfen tekrar dene.",
    "loginView.oauthFailed": "Oturum açma başarısız. Lütfen tekrar dene.",
    "loginView.oauthRegistrationRefused":
        "Bu sunucu Quark'ın oturum açma için kaydolmasına izin vermedi.",
    "loginView.oauthRegistrationRefusedFallback":
        "Bu sunucu Quark'ın oturum açma için kaydolmasına izin vermedi. Aşağıdaki diğer seçeneklerden birini kullan.",
    "loginView.oauthRegistrationRefusedReason": "Sunucu şöyle dedi: {reason}",
    "loginView.oauthRegistrationNetworkError":
        "Quark oturum açma için kaydolmak üzere sunucuya ulaşamadı. Bağlantını kontrol et ve tekrar dene.",
    "loginView.checkingServer": "Sunucu denetleniyor…",
    "loginView.homeserverHint":
        "Hesabının bulunduğu sunucu: @sen:sunucu adresinde iki noktadan sonraki kısım.",
    "loginView.homeserverHintRegister":
        "Hesabın bu sunucuda. Emin değil misin? matrix.org ücretsizdir ve herkese açıktır.",
    "loginView.oauthLoginExplainer":
        "{server} seni kendi hesap sayfasında oturuma alır. Quark onu açar ve doğrudan buraya oturum açmış olarak dönersin.",
    "loginView.oauthRegisterExplainer":
        "{server} yeni hesapları kendi hesap sayfasında oluşturur. Quark onu açar; orada bir kullanıcı adı ve şifre seç, doğrudan buraya oturum açmış olarak dönersin.",
    "loginView.continueTo": "{host} adresine devam et",
    "loginView.createAccountOn": "{server} üzerinde hesap oluştur",
    "loginView.advancedOptions": "Gelişmiş seçenekler",
    // src/lib/components/layout/EncryptionSetupDialog.svelte
    "encryptionSetup.setupTitle": "Hesabın korunuyor",
    "encryptionSetup.setupBody":
        "Özel sohbetlerin uçtan uca şifrelidir. Quark, yeni cihazlarında da okuyabilmen için kurtarmayı ayarlıyor.",
    "encryptionSetup.passwordBody": "Devam etmek için hesap şifreni gir.",
    "encryptionSetup.setUp": "Devam et",
    "encryptionSetup.unlockingTitle": "Mesajların geri yükleniyor",
    "encryptionSetup.unlockingBody":
        "Bu cihazda şifreli geçmişinin kilidi açılıyor.",
    "encryptionSetup.later": "Şimdi değil",
    "encryptionSetup.saveKeyTitle": "Kurtarma anahtarını kaydet",
    "encryptionSetup.saveKeyBody":
        "Bu anahtar yeni bir cihazda şifreli mesajlarının kilidini açar. Yalnızca bir kez gösterilir: bir şifre yöneticisine kaydet veya indir. O olmadan kaybolan bir cihaz kaybolan mesajlar anlamına gelebilir.",
    "encryptionSetup.downloadKey": "İndir",
    "encryptionSetup.keyFileHeader": "{userId} için Quark kurtarma anahtarı",
    "encryptionSetup.doneTitle": "Her şey hazır",
    "encryptionSetup.doneBody":
        "Bu cihazda şifreleme ayarlandı. Mesajların ve diğer cihazlardaki geçmişin burada kullanılabilir.",
    "encryptionSetup.previousPasswordTitle": "Eski mesajları geri yükle",
    "encryptionSetup.previousPasswordBody":
        "Kurtarma ayarlandığından beri hesap şifren değişti. Eski mesajlarının kilidini burada açmak için önceki şifreni gir ya da onlar olmadan devam etmek için atla.",
    "encryptionSetup.previousPasswordWrong":
        "Bu şifre eski mesajlarının kilidini açmadı. Önceki şifreni dene.",
    "encryptionSetup.skip": "Atla",
    "encryptionSetup.enterPassphraseTitle": "Kurtarma parolanı gir",
    "encryptionSetup.confirmTitle": "Sen olduğunu doğrula",
    "encryptionSetup.confirmBody":
        "Bu hesap şifrelemeyi zaten kullanıyor. Bu yeni cihazı onayla ki şifreli mesajlarını ve geçmişini okuyabilsin.",
    "encryptionSetup.useAnotherDevice": "Başka bir cihaz kullan",
    "encryptionSetup.usePassword": "Şifreni kullan",
    "encryptionSetup.useRecoveryKey": "Kurtarma anahtarını kullan",
    "encryptionSetup.verifyInsteadHint":
        "Bu cihazı zaten oturum açık olduğun bir cihazdan onaylamak kurtarma anahtarı olmadan çalışır.",
    "encryptionSetup.fromOtherDeviceTimeout":
        "Hiçbir cihaz yanıt vermedi. Bunun zaten çalıştığı bir cihazda Quark'ı aç, sonra tekrar dene.",
    "encryptionSetup.fromOtherDeviceNone":
        "Sorulacak başka doğrulanmış cihaz yok. Bunun yerine kurtarma anahtarını kullan.",
    "encryptionSetup.fromOtherDeviceWaiting":
        "Quark'ı bunun zaten çalıştığı bir cihazda açık tut. Anahtarı kendisi gönderir; onaylanacak bir şey yok.",
    "encryptionSetup.fromOtherDeviceTitle": "Diğer cihazlarına soruluyor",
    "encryptionSetup.fromOtherDevice": "Başka bir cihazdan al",
    "encryptionSetup.anotherDeviceHint":
        "Başka bir cihaz, zaten oturum açık olduğun bir cihaz demek, ör. telefonundaki Quark veya Element uygulaması. Onaylamak için bir istek gösterecek.",
    "encryptionSetup.recoveryKeyHint":
        'Kurtarma anahtarın "EsT" ile başlar. Şifrelemeyi ilk ayarladığında kaydetmiştin.',
    "encryptionSetup.cantConfirm":
        "Kurtarma anahtarını ve diğer cihazlarını mı kaybettin?",
    "encryptionSetup.enterKeyTitle": "Kurtarma anahtarı",
    "encryptionSetup.enterKeyBody":
        "Şifrelemeyi ayarladığında kaydettiğin kurtarma anahtarını yapıştır. Boşluklar önemli değil.",
    "encryptionSetup.enterPassphraseBody":
        "Hesap şifreni (değiştirdiysen önceki şifreni) veya kurtarma parolanı gir.",
    "encryptionSetup.back": "Geri",
    "encryptionSetup.connectBackupTitle": "Mesaj geçmişini geri yükle",
    "encryptionSetup.connectBackupBody":
        "Bu cihaz doğrulandı, ama henüz şifreli mesaj yedeğine bağlı değil. Geçmişini geri yüklemek için kurtarma anahtarını gir.",
    "encryptionSetup.connectBackupPasswordBody":
        "Bu cihaz doğrulandı, ama henüz şifreli mesaj yedeğine bağlı değil. Geçmişini geri yüklemek için şifreni doğrula.",
    "encryptionSetup.checking": "Şifrelemen denetleniyor…",
    "encryptionSetup.tryAgain": "Yeniden deneyin",
    "encryptionSetup.openSecuritySettings": "Güvenlik ayarlarını aç",
    // src/lib/matrix/registration.ts
    "registration.cancelled": "Hesap oluşturma iptal edildi.",
    "registration.noSupportedFlow":
        "Bu sunucu Quark'ın tamamlayamayacağı bir kayıt adımı istiyor. Hesabı sunucunun kendi web sitesinde oluşturmayı dene.",
    "registration.stageKeptFailing":
        "Sunucu bir kayıt adımını reddetmeye devam etti. Lütfen tekrar dene.",
    "registration.userInUse": "Bu kullanıcı adı alınmış. Başka bir tane dene.",
    "registration.invalidUsername":
        "Bu kullanıcı adına izin verilmiyor. Küçük harf, rakam ve . _ = - / kullan",
    "registration.exclusiveUsername":
        "Bu kullanıcı adı bu sunucuda ayrılmış. Başka bir tane dene.",
    "registration.weakPassword": "Bu şifre çok zayıf. Daha uzun bir tane dene.",
    "registration.weakPasswordReason": "Bu şifre çok zayıf: {reason}",
    "registration.emailInUse":
        "Bu e-posta adresi başka bir hesap tarafından zaten kullanılıyor.",
    "registration.emailNotAllowed":
        "Bu sunucu bu e-posta adresini kabul etmiyor.",
    "registration.rateLimited":
        "Çok fazla deneme. Bir dakika bekle, sonra tekrar dene.",
    "registration.stepNotAccepted":
        "Sunucu bu adımı kabul etmedi. Lütfen tekrar dene.",
    "registration.closed": "Bu sunucu yeni hesap kabul etmiyor.",
    "registration.invalidToken":
        "Bu kayıt belirteci geçerli değil. Kontrol et ve tekrar dene.",
    "registration.refused": "Sunucu hesabı oluşturmayı reddetti.",
    "registration.refusedReason":
        "Sunucu hesabı oluşturmayı reddetti: {reason}",
    "registration.serverUnreachable":
        "Sunucuya ulaşılamadı. Adresi ve bağlantını kontrol et.",
    "registration.usernameLowercase": "Kullanıcı adları küçük harf olmalı.",
    "registration.usernameCharacters":
        "Yalnızca küçük harf, rakam ve . _ = - / kullan",
    "registration.usernameHint":
        "Bir kullanıcı adı seç. İnsanlar seni onunla bulacak.",
    "registration.usernameAvailable": "{userId} kullanılabilir",
    "registration.yourAddressWillBe": "Adresin {userId} olacak",
    "registration.confirmPassword": "Şifreyi Onayla",
    "registration.passwordsDontMatch": "Şifreler eşleşmiyor.",
    "registration.closedOnServer":
        "{server} şu anda yeni hesap kabul etmiyor. Hesap oluşturmak için başka bir sunucu seç.",
    "registration.useOtherServer":
        "Bunun yerine {server} üzerinde hesap oluştur",
    "registration.tokenTitle": "Kayıt anahtarı",
    "registration.tokenBody":
        "{server} yalnızca davetlidir. Sunucu yöneticisinin sana verdiği kayıt belirtecini gir.",
    "registration.termsTitle": "Sunucunun şartlarını kabul et",
    "registration.termsBody":
        "{server} hesabını oluşturmadan önce bunları kabul etmeni istiyor:",
    "registration.termsAccept": "Bu şartları okudum ve kabul ediyorum",
    "registration.emailTitle": "E-postanı doğrula",
    "registration.emailBody":
        "{server} hesabını oluşturmak için bir e-posta adresi istiyor. Onaylaman için sana bir bağlantı göndereceğiz.",
    "registration.emailPlaceholder": "sen@ornek.com",
    "registration.sendEmail": "E-posta gönder",
    "registration.emailSent":
        "{email} adresine bir bağlantı gönderdik. Aç, sonra buraya dönüp Devam Et'e bas.",
    "registration.emailNotConfirmed":
        "E-posta henüz onaylanmadı. İçindeki bağlantıyı aç, sonra Devam Et'e bas.",
    "registration.emailConfirmed": "Devam Et",
    "registration.captchaTitle": "Robot olmadığını kanıtla",
    "registration.captchaBody":
        "{server} bir captcha çözmeni istiyor. Sunucunun sayfasında açılır; bitince buraya dön.",
    "registration.fallbackTitle": "Bir adım daha",
    "registration.fallbackBody":
        "{server} kendi sayfasında bir adımı tamamlamanı istiyor. Bitince buraya dön.",
    "registration.openStepPage": "Sayfayı aç",
    "registration.stepDone": "Bitirdim",
    // src/lib/components/layout/MemberList.svelte
    "memberList.members": "Üyeler: {length}",
    "memberList.activeOnly": "Etkin üyeler gösteriliyor",
    "memberList.creators": "Oluşturanlar: {length}",
    "memberList.admins": "Yöneticiler: {length}",
    "memberList.admin": "Yönetici",
    "memberList.moderators": "Moderatörler: {length}",
    "memberList.defaultRoleMember": "Üye",
    "memberList.roleSection": "{name}: {length}",
    "memberList.search": "Üyeleri filtrele...",
    "memberList.online": "Çevrimiçi",
    "memberList.offline": "Çevrimdışı",
    "memberList.dm": "Özel Mesaj",
    "memberList.call": "Arama",
    "memberList.kick": "At",
    "memberList.ban": "Yasakla",
    "memberList.customStatus": "Özel durum",
    "memberList.activity": "Aktivite",
    "memberList.collapse": "Daralt",
    "memberList.expand": "Genişlet",
    // src/lib/components/messages/MessageActionsSheet.svelte
    "messageActionsSheet.thisMessage": "Bu mesaj {label}ılsın mı?",
    "messageActionsSheet.messageActions": "Mesaj işlemleri",
    // src/lib/components/layout/MessageArea.svelte
    "messageArea.dropToAttach": "Eklemek için bırak",
    "messageArea.unreadNotifications": "Okunmamış bildirimler",
    "messageArea.encryptionEnabled": "Şifreleme etkin",
    "messageArea.joiningVoiceCall": "Sesli aramaya katılınıyor…",
    "messageArea.startVoiceCall": "Sesli arama başlat",
    "messageArea.showCall": "Arama görünümünü aç",
    "messageArea.searchMessages": "Mesajlarda ara",
    "messageArea.threads": "Konular",
    "messageArea.toggleThreadsList": "Konu listesini aç/kapat",
    "messageArea.unreadThreadMentions": "Okunmamış konu bahsetmeleri",
    "messageArea.unreadThreads": "Okunmamış konular",
    "messageArea.pinnedMessages": "Sabitlenmiş mesajlar",
    "messageArea.notificationsInbox": "Bildirim gelen kutusu",
    "messageArea.mediaAndFiles": "Medya ve dosyalar",
    "messageArea.widgets": "Widget'lar",
    "messageArea.toggleMemberList": "Üye listesini aç/kapat",
    "messageArea.more": "Daha fazla",
    "messageArea.moreRoomOptions": "Diğer oda seçenekleri",
    "messageArea.messageTimeline": "Mesaj zaman çizelgesi",
    "messageArea.welcomeTo": "# kanalına hoş geldin",
    "messageArea.thisIsTheBeginningOfThe": "Bu # kanalının başlangıcı",
    "messageArea.loadingHistory": "Daha eski mesajlar yükleniyor",
    "messageArea.room": "oda.",
    "messageArea.dmStart":
        "{name} ile doğrudan mesaj geçmişinin başlangıcı burası.",
    "messageArea.newMessages": "Yeni Mesajlar",
    "messageArea.unreadSince":
        "{count, plural, one {{since} tarihinden beri # yeni mesaj} other {{since} tarihinden beri # yeni mesaj}}",
    "messageArea.markAsRead": "Okundu olarak işaretle",
    "messageArea.unreadSinceMany":
        "{since} tarihinden beri {count}+ yeni mesaj",
    "messageArea.unreadMany": "{count}+ yeni mesaj",
    "messageArea.messageFromABlockedUser": "Engellenen kullanıcıdan mesaj",
    "messageArea.showBlockedMessage": "Engellenen mesajı göster",
    "messageArea.thisRoomHasBeenUpgraded": "Bu oda yükseltildi",
    "messageArea.goToNewRoom": "Yeni odaya git",
    "messageArea.joinNewRoom": "Yeni odaya katıl",
    "messageArea.jumpToPresent": "Şimdiye git",
    "messageArea.searchingForMessage": "Mesaj aranıyor…",
    "messageArea.viewingMessageContext": "Mesaj bağlamı görüntüleniyor",
    "messageArea.returnToLive": "Canlıya dön",
    "messageArea.closePanel": "Paneli kapat",
    "messageArea.someone": "Herhangi biri",
    "messageArea.pinnedMessagesCount": "Sabitlenmiş mesajlar ({count})",
    // src/lib/components/messages/MessageInput.svelte
    "messagesMediaSettings.showJoinEvents": "Katılma olaylarını göster",
    "messagesMediaSettings.showJoinEventsDesc":
        "Biri odaya katıldığında zaman çizelgesinde bir satır.",
    "messagesMediaSettings.showLeaveEvents": "Ayrılma olaylarını göster",
    "messagesMediaSettings.showLeaveEventsDesc":
        "Biri ayrıldığında, atıldığında veya yasaklandığında bir satır.",
    "membershipLine.joined": "odaya katıldı",
    "membershipLine.left": "odadan ayrıldı",
    "membershipLine.kicked": "{actor} tarafından atıldı",
    "membershipLine.banned": "{actor} tarafından yasaklandı",
    "membershipLine.reason": "Sebep: {reason}",
    "messagesMediaSettings.pingOnReply": "Yanıtta bildirim gönder",
    "messagesMediaSettings.pingOnReplyDescription":
        "Yeni yanıtlar, yanıtladığın mesajın yazarına @bahsetme gibi bildirim gönderir. Yanıt çubuğundan her yanıt için yine kapatabilirsin.",
    "messageInput.pingOn": "@ AÇIK",
    "messageInput.pingOff": "@ KAPALI",
    "messageInput.pingOnTitle": "Yazara bildirim gönder",
    "messageInput.pingOffTitle": "Yazara bildirim gönderme",
    "messageInput.replyingTo": "{replyTargetName} kişisine yanıt",
    "messageInput.cancelReplyEsc": "Yanıtı iptal et (Esc)",
    "messageInput.editingMessage": "Mesaj düzenleniyor",
    "messageInput.cancelEditEsc": "Düzenlemeyi iptal et (Esc)",
    "messageInput.editFailed": "Düzenleme kaydedilemedi",
    "messageInput.editAttachment": "Eki düzenle",
    "messageInput.editAttachment2": "{name} ekini düzenle",
    "messageInput.custom": "özel",
    "messageInput.yourEmotes": "İfadelerin",
    "messageInput.yourNextMessageWillStartA": "Sonraki mesajın bir",
    "messageInput.thread": "Konu",
    "messageInput.cancelThreadCreation": "Konu oluşturmayı iptal et",
    "messageInput.favouriteGifs": "Favori GIF'ler",
    "messageInput.sendMessage": "Mesajı gönder",
    "messageInput.isTyping": "{value} yazıyor…",
    "messageInput.andAreTyping": "{value} ve {value2} yazıyor…",
    "messageInput.andAreTyping2": "{value}, {value2} ve {value3} yazıyor…",
    "messageInput.severalPeopleAreTyping": "Birkaç kişi yazıyor…",
    "messageInput.noPermissionToSend": "Buraya mesaj gönderme iznin yok",
    "messageInput.selectARoomToStartChatting":
        "Sohbete başlamak için bir oda seç",
    "messageInput.replyInThread": "Konu içinde yanıtla...",
    "messageInput.replyTo": "{replyTargetName} kişisine yanıt ver...",
    "messageInput.message": "#{roomName} kanalına mesaj gönder",
    "messageInput.isNotAValidUser": '"{token}" geçerli bir kullanıcı değil',
    "messageInput.noRoomSelected": "Oda seçilmedi",
    "messageInput.isNotInThisRoom": "{userId} bu odada değil",
    "messageInput.youDonTHavePermissionTo":
        "Bu odada güç seviyelerini değiştirme iznin yok",
    "messageInput.unhandledCommand": "İşlenmeyen komut: /{name}",
    "messageInput.commandFailed": "Komut başarısız",
    "messageInput.failedToSend": "Gönderilemedi",
    "messageInput.unknownCommandEnterAgain":
        "Bilinmeyen komut: /{unknown}. Mesaj olarak göndermek için tekrar Enter'a bas.",
    "messageInput.unknownCommandTapAgain":
        "Bilinmeyen komut: /{unknown}. Mesaj olarak göndermek için tekrar gönder'e dokun.",
    "messageInput.sedNoMessage": "Burada düzenlenecek mesajın yok",
    "messageInput.sedNoMatch": '"{pattern}" son mesajında yok',
    "messageInput.sedEmpty": "Bu, son mesajını boş bırakır",
    "messageInput.sedFailed": "Son mesajın düzenlenemedi",
    "messageInput.sendingAttachments":
        "{count, plural, one {# ek gönderiliyor…} other {# ek gönderiliyor…}}",
    "messageInput.cancelSendingAttachments": "Göndermeyi iptal et",
    // src/lib/components/messages/MessageItem.svelte
    "messageItem.viewProfile": "Profili görüntüle",
    "messageItem.jumpToTheRepliedToMessage": "Yanıtlanan mesaja git:",
    "messageItem.originalMessageNotLoaded": "Özgün mesaj yüklenmedi",
    "messageItem.originalMessageDeleted": "Özgün mesaj silindi",
    "messageItem.originalMessageUnavailable": "Özgün mesaj kullanılamıyor",
    "messageItem.replyPreviewSticker": "Çıkartma",
    "messageItem.forwarded": "İletildi",
    "messageItem.forwardedFrom": "{name} kişisinden iletildi",
    "messageItem.forwardedEmoteActor": "Gönderen",
    "messageItem.requestKeys": "Anahtar iste",
    "messageItem.keysRequested": "Anahtarlar istendi",
    "messageItem.requestKeysHelp":
        "Tekrar dene, anahtar yedeğini kontrol et ve gönderenin oturumlarından bu mesajın anahtarını iste",
    "messageItem.replyPreviewPoll": "Oylama",
    "messageItem.replyPreviewImage": "Resim",
    "messageItem.replyPreviewVideo": "Video",
    "messageItem.replyPreviewAudio": "Ses",
    "messageItem.replyPreviewFile": "Dosya",
    "messageItem.replyPreviewGallery": "{n, plural, one {# ek} other {# ek}}",
    "messageItem.galleryLabel":
        "Galeri, {n, plural, one {# öğe} other {# öğe}}",
    "messageItem.galleryOpenItem": "{name} öğesini aç",
    "messageItem.galleryDownload": "{name} öğesini indir",
    "messageItem.galleryEmpty": "Boş galeri",
    "messageItem.edited": "(düzenlendi)",
    "messageItem.messageLoading": "Mesaj yükleniyor",
    "codeBlock.showMore": "Daha fazla göster",
    "codeBlock.showLess": "Daha az göster",
    "messageItem.decryptingImage": "Resim şifresi çözülüyor...",
    "messageItem.couldnTDecryptImage": "Resmin şifresi çözülemedi",
    "messageItem.imageUnavailable": "[Resim kullanılamıyor]",
    "messageItem.imageLoadFailed": "Resim yüklenemedi",
    "messageItem.largeImage": "Önizlemek için çok büyük.",
    "messageItem.largeImageSize": "{width} × {height} piksel",
    "messageItem.openLargeImage": "Yine de aç",
    "messageItem.spoiler": "Spoiler",
    "messageItem.gifBadge": "GIF",
    "messageItem.gifOpen": "GIF'i aç",
    "messageItem.revealSpoiler": "Spoiler'ı göster",
    "messageItem.decryptingVideo": "Videonun şifresi çözülüyor...",
    "messageItem.couldnTDecryptVideo": "Videonun şifresi çözülemedi",
    "messageItem.video": "Video",
    "messageItem.canTBePlayedHere": "Burada oynatılamaz",
    "messageItem.playbackFailedClickToRetry":
        "Oynatma başarısız · Yeniden denemek için tıkla",
    "messageItem.clickToPlay": "{videoDuration} · Oynatmak için tıkla",
    "messageItem.clickToPlay2": "Oynatmak için tıkla",
    "messageItem.audio": "Ses",
    "messageItem.kb": "{toFixed} KB",
    "messageItem.mb": "{toFixed} MB",
    "mediaProgress.ofTotal": "{total} içinden {loaded}",
    "messageItem.fileAttachment": "Dosya eki",
    "messageItem.download": "İndir",
    "messageItem.openThread": "Mesaj dizisi aç",
    "messageItem.failedToSend": "Gönderilemedi.",
    "sendError.blockedByEarlier":
        "Gönderilmedi: bu odadaki önceki bir mesaj başarısız oldu ve mesajlar sırayla çıkar. Önce başarısız olanı yeniden dene veya sil.",
    "sendError.retryAll": "Hepsini yeniden dene",
    "sendError.retryAllFailed":
        "Başarısız mesajları yeniden denemek işe yaramadı. Bağlantını kontrol et ve tekrar dene.",
    "messageItem.waitingOnEarlier":
        "Gönderilmedi: önceki başarısız bir mesaj bekleniyor.",
    "sendError.blockedByPolicyServer":
        "Bu odanın ilke sunucusu tarafından engellendi",
    "sendError.blockedByPolicyServerReason":
        "Bu odanın ilke sunucusu tarafından engellendi: {reason}",
    "messageItem.retrying": "Yeniden deneniyor…",
    "messageItem.showWhoReadThisMessage": "Bu mesajı kimin okuduğunu göster",
    "messageItem.readThis":
        "{count, plural, one {# kişi bunu okudu} other {# kişi bunu okudu}}",
    "messageItem.readBy": "Okuyanlar",
    "messageItem.messageActions": "Mesaj işlemleri",
    "messageItem.editMessage": "Mesajı düzenle",
    "messageItem.delete": "Silinsin mi?",
    "messageItem.yesDeleteMessage": "Evet, mesajı sil",
    "messageItem.yes": "Evet",
    "messageItem.noKeepMessage": "Hayır, mesajı tut",
    "messageItem.no": "Hayır",
    "messageItem.deleteMessage": "Mesajı sil",
    "messageItem.unpinMessage": "Mesajın sabitlemesini kaldır",
    "messageItem.pinMessage": "Mesajı sabitle",
    "messageItem.addReaction": "Tepki Ekle",
    "messageItem.quickReact": "Hızlı tepki",
    "messageItem.reactWith": "{emoji} ile tepki ver",
    "messageItem.couldnTAddReaction": "Tepki eklenemedi.",
    "messageItem.reply": "Yanıtla",
    "messageItem.replyInThread": "Konu içinde yanıtla\n",
    "messageItem.forwardMessage": "Mesajı ilet",
    "messageItem.moreActions": "Daha fazla işlem",
    "messageItem.linkCopied": "Bağlantı kopyalandı!",
    "messageItem.copyMessageLink": "Mesaj bağlantısını kopyala",
    "messageItem.linkCopied2": "Bağlantı kopyalandı",
    "messageItem.couldnTDeleteTheMessage": "Mesaj silinemedi",
    "messageItem.couldnTCopyTheMessageLink": "Mesaj bağlantısı kopyalanamadı",
    "messageItem.failedToUnpinMessage": "Mesajın sabitlemesi kaldırılamadı",
    "messageItem.failedToPinMessage": "Mesaj sabitlenemedi",
    "messageItem.couldNotOpenTheMatrixLink": "Matrix bağlantısı açılamadı",
    "messageItem.viewSource": "Kaynağı Görüntüle",
    // src/lib/components/messages/ViewSourceDialog.svelte
    "viewSource.title": "Mesaj kaynağı",
    "viewSource.decrypted": "Şifresi çözülmüş olay",
    "viewSource.encrypted": "Özgün (şifreli) olay",
    "viewSource.copied": "Kopyalandı",
    // src/lib/components/messages/MessageRedactAction.svelte
    "messageRedactAction.removeMessage": "Mesajı kaldır",
    "messageRedactAction.removeThisMessage": "Bu mesaj kaldırılsın mı?",
    "messageRedactAction.removing": "Siliniyor…",
    "messageRedactAction.failedToRemoveMessage": "Mesaj kaldırılamadı",
    // src/lib/components/messages/MessageReportAction.svelte
    "messageReportAction.reportMessage": "Mesajı bildir",
    "messageReportAction.reportSent": "Bildirim gönderildi",
    "messageReportAction.whyAreYouReportingThisMessage":
        "Bu mesajı neden bildiriyorsun?",
    "messageReportAction.markAsExtremelyOffensive":
        "Son derece saldırgan olarak işaretle",
    "messageReportAction.reporting": "Bildiriliyor…",
    "messageReportAction.report": "Şikayet et",
    // src/lib/components/layout/MessageSearchPanel.svelte
    "messageSearchPanel.searchMessages": "Mesajlarda Ara",
    "messageSearchPanel.thisRoom": "Bu oda",
    "messageSearchPanel.thisSpace": "Bu alan",
    "messageSearchPanel.thisSpaceTitle": "Alan: {name}",
    "messageSearchPanel.searchForMessagesInSpace":
        "{name} alanının her odasında mesaj ara.",
    "messageSearchPanel.allRooms": "Tüm odalar",
    "messageSearchPanel.searchSpace": "{name} içinde ara",
    "messageSearchPanel.searchTryFromOrHasImage":
        "Ara (from:, has:, before:, after:, in:)",
    "messageSearchPanel.searchForMessagesInThisRoom":
        "Bu odadaki mesajları ara.",
    "messageSearchPanel.searchForMessagesAllRooms":
        "Tüm odalardaki mesajları ara.",
    "messageSearchPanel.dateToday": "Bugün",
    "messageSearchPanel.dateYesterday": "Dün",
    "messageSearchPanel.dateWeekAgo": "7 gün önce",
    "messageSearchPanel.dateMonthAgo": "30 gün önce",
    "messageSearchPanel.dateThisMonth": "Bu ay",
    "messageSearchPanel.dateThisYear": "Bu yıl",
    "messageSearchPanel.noMatchesInTheResultsLoaded":
        "Şimdiye kadar yüklenen sonuçlarda eşleşme yok.",
    "messageSearchPanel.noResultsFor": '"{searched}" için sonuç yok.',
    "messageSearchPanel.searchFailed": "Arama başarısız",
    "messageSearchPanel.jumpFailed": "Bu mesaj sunucuda bulunamadı.",
    "messageSearchPanel.resultCount":
        "{count, plural, one {# sonuç} other {# sonuç}}",
    "messageSearchPanel.searchingOtherDevice": "Başka bir cihazda aranıyor...",
    "messageSearchPanel.searchedOtherDevice": "Başka bir cihazda arandı",
    "messageSearchPanel.includesOtherDevice":
        "Başka bir cihazdan sonuçlar içerir",
    "messageSearchPanel.noOtherDevice":
        "Yerel dizinleme kapalı ve başka bir doğrulanmış cihaz yanıt vermedi, bu yüzden şifreli mesajlarda arama yapılamadı.",
    // src/lib/components/settings/MessagesMediaSettings.svelte
    "messagesMediaSettings.messages": "Mesajlar",
    "messagesMediaSettings.showMatrixIds": "Matrix kimliklerini göster",
    "messagesMediaSettings.showFullMatrixIdsLikeUser":
        "Uygulama genelinde görünen adlar yerine @kullanici:sunucu gibi tam Matrix kimliklerini göster.",
    "messagesMediaSettings.readReceiptAvatars": "Okuma makbuzu avatarları",
    "messagesMediaSettings.showWhoHasReadEachMessage":
        "Her mesajı kimin okuduğunu altında küçük avatarlar olarak göster. Bu yalnızca bu cihazda gördüğünü değiştirir - başkalarının ne kadar okuduğunu görmesini engellemek için Gizlilik ve Güvenlik'teki Özel okuma makbuzlarını kullan.",
    "messagesMediaSettings.holdToOpenMessageMenu":
        "Mesaj menüsünü açmak için bas ve tut",
    "messagesMediaSettings.onTouchDevicesOpenAMessage":
        "Dokunmatik cihazlarda bir mesajın işlemlerini dokunmak yerine basılı tutarak aç. Kapalıyken dokunma menüyü açar.",
    "messagesMediaSettings.enterKeySends": "Enter tuşu mesaj gönderir",
    "messagesMediaSettings.enterKeySendsDescription":
        'Mobilde Enter tuşu yeni satır yerine mesajı gönderir. WhatsApp\'in "Enter gönderir" ayarı gibi. Kapalıyken gönder butonuna basarak gönderirsiniz.',
    "messagesMediaSettings.richTextComposer": "Zengin metin yazıcı",
    "messagesMediaSettings.richTextComposerDescription":
        "Yazıcıda Kalın, İtalik, Üstü Çizili ve Tek Yazı Tipi butonları olan bir biçimlendirme araç çubuğu göster. Kapalıyken markdown sözdizimi kullanın (ör. **kalın**).",
    "messagesMediaSettings.checkSpelling": "Yazımı denetle",
    "messagesMediaSettings.underlineMisspelledWordsAnd":
        "Yazarken yanlış yazılmış sözcüklerin altını çiz ve düzeltmeler öner. Bu cihazdaki mesaj düzenleyicilerinde yazım denetimini ve klavye otomatik düzeltmesini durdurmak için kapat.",
    "messagesMediaSettings.linkPreviews": "Bağlantı önizlemeleri",
    "messagesMediaSettings.whenOffNoLinkPreviewIs":
        "Kapalıyken hiçbir bağlantı önizlemesi yüklenmez ve ana sunucun senin adına bağlantılı sayfayı asla getirmez. Önizleme medyasının nereden yüklenileceğini Gizlilik ve Güvenlik bölümünde denetle.",
    "messagesMediaSettings.compactEmbeds": "Kompakt önizlemeler",
    "messagesMediaSettings.compactEmbedsDescription":
        "Sadece başlık ve alan adı gösteren, açıklamasız ve küçük resmi olan daha küçük bağlantı önizlemeleri göster. WhatsApp'ın satır içi önizlemeleri gibi.",
    "messagesMediaSettings.sendLinkPreviews":
        "Gönderdiğim mesajlara bağlantı önizlemeleri ekle",
    "messagesMediaSettings.sendLinkPreviewsDescription":
        "Her bağlantının bir önizlemesini oluşturur ve mesajla birlikte gönderir, böylece diğer istemciler sayfayı getirmeden gösterebilir. Masaüstü ve Android'de sayfa bu cihazdan getirilir, bu yüzden bağlantılı site IP adresini görür; web'de ana sunucun getirir.",
    "messagesMediaSettings.autoplayGifVideos": "GIF videolarını otomatik oynat",
    "messagesMediaSettings.autoplayGifVideosDescription":
        "GIF olarak gönderilen videolar kendiliğinden oynatılmaya başlar. Kapalıyken oynatmak için birine tıkla.",
    "messagesMediaSettings.pauseVideosOffScreen":
        "Ekran dışındaki videoları duraklat",
    "messagesMediaSettings.pauseAPlayingVideoWhenIt":
        "Pil tasarrufu için oynayan bir video görünümden çıktığında duraklat. Geri kaydırdığında onu kendin yeniden başlatırsın.",
    "messagesMediaSettings.sendVideosThatStreamFaster":
        "Daha hızlı akış için video gönder",
    "messagesMediaSettings.rearrangeMp4VideosYouSend":
        "Gönderdiğin MP4 videolarını indirilirken oynatılmaya başlanacak şekilde yeniden düzenle. Hiçbir şey yeniden kodlanmaz ve görüntü değişmez. Dosyaları olduğu gibi göndermek için bunu kapat.",
    "messagesMediaSettings.sendPhotosThatAppearSooner":
        "Daha erken görünen fotoğraf gönder",
    "messagesMediaSettings.rewriteJpegPhotosYouSend":
        "Gönderdiğin JPEG fotoğraflarını, insanlar tüm resmi hemen görsün ve indirildikçe keskinleşsin diye yeniden yaz. Hiçbir şey yeniden kodlanmaz ve görüntü değişmez. Dosyaları olduğu gibi göndermek için bunu kapat.",
    "messagesMediaSettings.removeLocationAndMetadata":
        "Yüklemelerden konum ve diğer üst verileri kaldır",
    "messagesMediaSettings.stripMetadataDescription":
        "Gönderdiğin fotoğraf ve videolardan EXIF, GPS konumu, kamera ayrıntıları ve diğer gizli üst verileri çıkar. Görüntü değişmez ve fotoğrafların düz görünmesi için dönüş korunur.",
    "messagesMediaSettings.stripMetadataWarning":
        "Uyarı: bu kapalıyken gönderdiğin dosyalar kişisel bilgilerini, çekildikleri konum dahil, sızdırabilir.",
    "messagesMediaSettings.hideRecentEmoji":
        "Son kullanılan emoji bölümünü gizle",
    "messagesMediaSettings.hideRecentEmojiDescription":
        "Son kullandığın emojileri emoji seçicinin üstünde gösterme.",
    "messagesMediaSettings.recentEmojiCount": "Son kullanılan emoji gösterilir",
    "messagesMediaSettings.recentEmojiCountDescription":
        "Son kullandığın emojilerden kaç tanesinin emoji seçicinin üstünde görüneceği.",
    "messagesMediaSettings.quickReactions": "Hızlı tepkiler",
    "messagesMediaSettings.quickReactionsDescription":
        "En son kullandığın emojiler mesajın üzerine gelince çıkan çubukta tek tıkla tepki olarak (masaüstü). Sağ tık menüsü de bunları sunar.",
    "messagesMediaSettings.quickReactionsOff": "Kapalı",
    "messagesMediaSettings.randomizeFileNames": "Dosya adlarını rastgele yap",
    "messagesMediaSettings.randomizeFileNamesDescription":
        "Dosyaları gerçek adları yerine harf ve rakamlardan oluşan rastgele bir adla yükle. Dosya uzantısı korunur, .tar.gz gibi olanlar dahil.",
    "messagesMediaSettings.sendGifsAsGifv":
        "GIF'leri GIF videosu olarak gönder",
    "messagesMediaSettings.sendGifsAsGifvDescription":
        "Canlı GIF'ler gönderilmeden önce döngülü, sessiz bir WebM videosuna dönüştürülür. Çok daha küçük ve saydamlığı korur. Diğer uygulamalar bunu normal video olarak gösterebilir.",
    "messagesMediaSettings.defaultTab": "Varsayılan sekme",
    "messagesMediaSettings.whichTabTheGifPickerOpens":
        "GIF seçicinin hangi sekmede açılacağı.",
    "messagesMediaSettings.defaultGifTab": "Varsayılan GIF sekmesi",
    "messagesMediaSettings.favourites": "Favoriler",
    // src/lib/components/ui/ModalDialog.fixture.svelte
    "modalDialog.fixture.fixtureDialog": "Örnek iletişim kutusu",
    // src/lib/components/settings/NotificationSettings.svelte
    "notificationSettings.thisDevice": "Bu cihaz",
    "notificationSettings.systemPermission": "Sistem izni",
    "notificationSettings.pushNotifications": "Anlık bildirimler",
    "notificationSettings.permissionIsBlockedInSystemSettings":
        "İzin sistem ayarlarında engellenmiş",
    "notificationSettings.notificationsAreNotSupportedHere":
        "Bildirimler burada desteklenmiyor",
    "notificationSettings.allowThisAppToSendNotifications":
        "Bu uygulamanın bildirim göndermesine izin ver",
    "notificationSettings.requesting": "İsteniyor…",
    "notificationSettings.blocked": "Engellendi",
    "notificationSettings.unavailable": "kullanılamıyor",
    "notificationSettings.enable": "Etkinleştir",
    "notificationSettings.pushService": "İtme hizmeti",
    "notificationSettings.pushServiceLabel": "Şununla teslim edilir",
    "notificationSettings.pushServiceDescription":
        "Uygulama kapalıyken bildirimlerin bu cihaza nasıl ulaşacağı. UnifiedPush, Google hizmetleri olmadan ntfy gibi bir dağıtıcı uygulaması üzerinden çalışır.",
    "notificationSettings.pushServiceAutomatic": "Otomatik",
    "notificationSettings.pushServiceFcm": "Google (Firebase)",
    "notificationSettings.pushServiceFcmUnavailable":
        "Google (Firebase), burada kullanılamaz",
    "notificationSettings.pushServiceUnifiedPush": "UnifiedPush: {label}",
    "notificationSettings.pushServiceNoDistributor":
        "UnifiedPush dağıtıcısı yüklü değil. Google hizmetleri olmadan bildirim almak için bir tane yükle (örneğin ntfy).",
    "notificationSettings.pushServiceActiveFcm":
        "Şu anda Google (Firebase) kullanılıyor.",
    "notificationSettings.pushServiceActiveUnifiedPush":
        "Şu anda UnifiedPush ({label}) kullanılıyor.",
    "notificationSettings.pushServiceActiveNone":
        "Etkin bir itme hizmeti yok, bu yüzden bildirimler yalnızca uygulama açıkken gelir.",
    "notificationSettings.pushServiceSwitchFailed":
        "İtme hizmeti değiştirilemedi",
    "notificationSettings.sound": "Ses",
    "notificationSettings.notificationSound": "Bildirim sesi",
    "notificationSettings.playASoundForLoudNotifications":
        "Sesli bildirimler için bir ses çal",
    "notificationSettings.desktopAlerts": "Masaüstü uyarıları",
    "notificationSettings.popUpAndTaskbarFlash":
        "Açılır pencere ve görev çubuğu yanıp sönmesi",
    "notificationSettings.whichNotificationsShowASystemPop":
        "Hangi bildirimlerin pencere arka plandayken sistem açılır penceresi göstereceği ve görev çubuğu simgesini yanıp söndüreceği.",
    "notificationSettings.popUps": "Açılır pencereler",
    "notificationSettings.popUpNotifications": "Açılır bildirimler",
    "notificationSettings.whichNotificationsShowASystemPopUp":
        "Uygulama arka plandayken hangi bildirimlerin sistem açılır penceresi göstereceği.",
    "notificationSettings.multipleDevices": "Birden Fazla Cihaz",
    "notificationSettings.quietOnMyOtherDevices": "Diğer cihazlarımda sessiz",
    "notificationSettings.whileYouReActivelyUsingOne":
        "Bir cihazı etkin olarak kullanırken diğerleri, o cihaz bu kadar süre boşta kalana kadar bildirim sesini ve açılır pencereyi atlar. Hesabındaki her cihaz için geçerlidir; bildirimler yine gelen kutunda görünür ve okunmamış sayıları değişmez.",
    "notificationSettings.custom": "Özel…",
    "notificationSettings.customQuietDurationInMinutes":
        "Özel sessiz süre, dakika olarak",
    "notificationSettings.minutesMax":
        "dakika (en fazla {MAX_CUSTOM_GRACE_MINUTES})",
    "notificationSettings.couldnTSaveToYourAccount":
        "Hesabına kaydedilemedi - diğer cihazların eski ayarı koruyabilir. Bağlantını kontrol et ve tekrar dene.",
    "notificationSettings.retrySavingTheOtherDeviceQuiet":
        "Diğer cihaz sessiz ayarını kaydetmeyi yeniden dene",
    "notificationSettings.retrying": "Yeniden deneniyor…",
    "notificationSettings.rules": "Kurallar",
    "notificationSettings.notificationRules": "Bildirim Kuralları",
    "notificationSettings.loudNotifyWithSoundSilentNotify":
        "Sesli = sesle bildir · Sessiz = sessiz bildir · Kapalı = bildirim yok",
    "notificationSettings.keywordHighlights": "Anahtar Sözcük Vurguları",
    "notificationSettings.getNotifiedWhenAMessageContains":
        "Bir mesaj bir sözcük veya ifade içerdiğinde bildir al. Eşleştirme büyük/küçük harfe duyarlı değildir;",
    "notificationSettings.and": "ve",
    "notificationSettings.areWildcards": "joker karakterlerdir.",
    "notificationSettings.addAKeyword": "Bir anahtar sözcük ekle…",
    "notificationSettings.newKeyword": "Yeni anahtar kelime",
    "notificationSettings.noKeywordRulesYet":
        "Henüz anahtar sözcük kuralı yok.",
    "notificationSettings.behaviorFor": "{pattern} için davranış",
    "notificationSettings.enable2": "{pattern} etkinleştir",
    "notificationSettings.loudOnly": "Yalnızca sesli",
    "notificationSettings.onlyNotificationsThatMakeASound":
        "Yalnızca ses çıkaran bildirimler",
    "notificationSettings.silentAndLoud": "Sessiz ve sesli",
    "notificationSettings.everyNotificationLoudOrSilent":
        "Sesli ya da sessiz her bildirim",
    "notificationSettings.none": "Yok",
    "notificationSettings.neverAlertOnThisDevice": "Bu cihazda asla uyar",
    "notificationSettings.couldNotSaveNotificationSetting":
        "Bildirim ayarı kaydedilemedi",
    "notificationSettings.highlightSound": "Vurgu + Ses",
    "notificationSettings.notifyWithAHighlightAndSound":
        "Vurgu ve sesle bildir",
    "notificationSettings.highlight": "Vurgula",
    "notificationSettings.notifyWithAHighlight": "Vurguyla bildir",
    "notificationSettings.notify": "Bildir",
    "notificationSettings.notifyWithoutAHighlight": "Vurgusuz bildir",
    "notificationSettings.failedToAddKeyword": "Anahtar sözcük eklenemedi",
    "notificationSettings.failedToUpdateKeyword":
        "Anahtar sözcük güncellenemedi",
    "notificationSettings.failedToDeleteKeyword": "Anahtar sözcük silinemedi",
    "notificationSettings.accountNotificationsOff":
        "Bu hesap için bildirimler kapalı",
    "notificationSettings.accountNotificationsOffDetail":
        "Bu hesabın tüm bildirimleri sunucuda kapatılmış, muhtemelen başka bir uygulamadan, bu yüzden aşağıdaki ayarlar ne derse desin hiçbir cihazda bildirim gelmez.",
    "notificationSettings.accountNotifications": "Bu hesap için bildirimler",
    "notificationSettings.accountNotificationsDetail":
        "Bu hesap için tüm cihazlarında bildirimleri açar veya kapatır.",
    "notificationSettings.thisDeviceNotifications": "Bu cihazdaki bildirimler",
    "notificationSettings.thisDeviceNotificationsDetail":
        "Yalnızca bu cihazda açılır pencereleri, sesleri ve itmeyi kapatır. Diğer cihazların bildirim göndermeye devam eder.",
    "notificationSettings.couldNotUpdateNotifications":
        "Bildirim ayarları güncellenemedi",
    "notificationSettings.turnOn": "Aç",
    "notificationSettings.couldNotTurnOnNotifications": "Bildirimler açılamadı",
    "notificationSettings.iosPushTitle": "iOS itme bildirimleri",
    "notificationSettings.iosPushModeLabel": "İtme aktarıcısı",
    "notificationSettings.iosPushModeDescription":
        "Yandan yüklenen iOS yapıları bildirimleri harici bir aktarıcı uygulaması veya eşlik eden web uygulaması üzerinden alır.",
    "notificationSettings.iosPushModeOff": "Kapalı",
    "notificationSettings.iosPushModeBark": "Bark (Arama zili için önerilir)",
    "notificationSettings.iosPushModeNtfy": "ntfy",
    "notificationSettings.iosPushModePwa":
        "Eşlik Eden İtme PWA'sı (quark.fatihertem.com/apns_pwa)",
    "notificationSettings.iosPushBarkUrlLabel": "Bark itme URL'si",
    "notificationSettings.iosPushBarkUrlPlaceholder":
        "https://api.day.app/your_device_key",
    "notificationSettings.iosPushBarkUrlHint":
        "App Store'dan Bark'ı yükle, sonra Bark sunucu URL'ni ve cihaz anahtarını buraya yapıştır.",
    "notificationSettings.iosPushNtfyUrlLabel": "ntfy konu URL'si",
    "notificationSettings.iosPushNtfyUrlPlaceholder":
        "https://ntfy.sh/your-secret-topic",
    "notificationSettings.iosPushNtfyUrlHint":
        "App Store'dan ntfy'yi yükle, tahmin edilmesi zor bir konuya abone ol ve tam URL'sini buraya yapıştır.",
    "notificationSettings.iosPushNtfyTokenLabel":
        "Erişim belirteci (isteğe bağlı)",
    "notificationSettings.iosPushNtfyTokenPlaceholder": "tk_...",
    "notificationSettings.iosPushSave": "Kaydet ve kaydol",
    "notificationSettings.iosPushSaving": "Kaydediliyor...",
    "notificationSettings.iosPushSaved": "İtme aktarıcısı kaydedildi.",
    "notificationSettings.iosPushInvalidBarkUrl":
        "Cihaz anahtarını içeren geçerli bir https:// Bark URL'si gir.",
    "notificationSettings.iosPushInvalidNtfyUrl":
        "Geçerli bir https:// ntfy konu URL'si gir.",
    "notificationSettings.iosPushInvalidNtfyToken":
        "Erişim belirteci satır sonu içeremez.",
    "notificationSettings.iosPushSendUnencryptedLabel":
        "Şifresiz mesaj ayrıntılarını itme aktarıcısından gönder",
    "notificationSettings.iosPushSendUnencryptedDescription":
        "Bark/ntfy başlıklarında genel uyarılar yerine gönderen adlarını, oda adlarını ve şifresiz mesaj metnini ekle.",
    "notificationSettings.iosPushSendUnencryptedWarning":
        'Gizlilik uyarısı: Bunu açmak gönderen adlarını, oda adlarını ve şifresiz odalardaki mesaj metnini Sygnal itme ağ geçidi, Bark/ntfy ve Apple APNs üzerinden gönderir. Şifreli odalar yine yalnızca gönderen ve oda üst verisini açığa çıkarır ve "Şifreli mesaj" gösterir. İtmeleri yalnızca olay kimliğiyle tutmak için bunu kapalı bırak.',
    "notificationSettings.iosPushPwaDescription":
        "Web Push ile gönderen ve mesaj önizlemeleriyle tam uçtan uca şifreli bildirimler al. Bu bağlantıyı Safari'de aç, Paylaş'a dokun, sonra Ana Ekrana Ekle'ye dokun, ardından oturum açmak, şifrelemeyi doğrulamak ve itmeyi etkinleştirmek için Ana Ekranından Quark Push'u aç.",
    "notificationSettings.iosPushPwaOpenSafari": "Kurulum bağlantısını aç",
    "notificationSettings.iosPushPwaCopyLink": "Bağlantıyı kopyala",
    "notificationSettings.iosPushPwaCopied": "Bağlantı kopyalandı",
    "notificationSettings.iosPushActiveBark": "Etkin: Bark aktarıcısı kayıtlı.",
    "notificationSettings.iosPushActiveNtfy": "Etkin: ntfy aktarıcısı kayıtlı.",
    "notificationSettings.iosPushActivePwa":
        "Etkin: Eşlik Eden İtme PWA'sı tarafından yönetiliyor.",
    "notificationSettings.iosPushActiveOff":
        "Bu iOS cihazında itme bildirimleri kapalı.",
    "notificationSettings.iosPushCustomHostWarning":
        "Varsayılan Quark aktarıcısı yalnızca bark.fatihertem.com, api.day.app ve ntfy.sh adreslerine iletir. Özel barındırıcılar allow_arbitrary_hosts etkin kendi barındırdığın bir aktarıcı gerektirir, yoksa teslimat sessizce başarısız olur.",
    "notificationSettings.iosPushPwaRefresh": "Durumu yenile",
    "notificationSettings.iosPushPwaChecking": "Denetleniyor...",
    "notificationSettings.iosPushPwaStep1":
        "Kurulum bağlantısını Safari'de aç, Paylaş'a dokun ve Ana Ekrana Ekle'yi seç.",
    "notificationSettings.iosPushPwaStep2Connected":
        "Quark Push bağlandı ({deviceId}).",
    "notificationSettings.iosPushPwaStep2Waiting":
        "Ana Ekranında Quark Push'a oturum açman bekleniyor.",
    "notificationSettings.iosPushPwaStep3Pending":
        "Oturum açtıktan sonra Quark Push'u doğrula ki mesaj önizlemelerinin şifresini çözebilsin.",
    "notificationSettings.iosPushPwaStep3Verified":
        "Quark Push cihazı şifreli mesajlar için doğrulandı.",
    "notificationSettings.iosPushPwaStep3Unverified":
        "Mesaj önizlemelerinin şifresini çözmek için bu Quark Push cihazını doğrula.",
    "notificationSettings.iosPushPwaVerifyButton": "Oturumu doğrula",
    // src/lib/components/layout/NotificationsPanel.svelte
    "notificationsPanel.clearAll": "Hepsini temizle",
    "notificationsPanel.couldNotRefreshServerNotificationsTap":
        "Sunucu bildirimleri yenilenemedi. Yeniden denemek için dokun.",
    "notificationsPanel.noNotifications": "Bildirim yok.",
    "notificationsPanel.jumpToMessage": "Mesaja git:",
    "notificationsPanel.in": "#{roomName} kanalında",
    "notificationsPanel.message": "(mesaj)",
    // src/lib/components/messages/OutboxStrip.svelte
    "outboxStrip.queued": "Sırada",
    "outboxStrip.sending": "Gönderiliyor…",
    "outboxStrip.failed": "Başarısız",
    // src/lib/components/layout/OwnStatusEditor.svelte
    "ownStatusEditor.pickAStatusEmoji": "Bir durum emojisi seç",
    "ownStatusEditor.whatSHappening": "Ne oluyor?",
    "ownStatusEditor.statusText": "Durum metni",
    "ownStatusEditor.clearStatus": "Durumu temizle",
    "ownStatusEditor.couldNotSaveStatus": "Durum kaydedilemedi",
    // src/lib/components/layout/PinnedMessagesPanel.svelte
    "pinnedMessagesPanel.pinnedMessages": "Sabitlenmiş mesajlar",
    "pinnedMessagesPanel.noPinnedMessages": "Sabitlenmiş mesaj yok.",
    "pinnedMessagesPanel.jump": "Git",
    "pinnedMessagesPanel.unpin": "Sabitlemeyi kaldır",
    // src/lib/components/plugins/PluginPopoverHost.svelte
    "pluginPopoverHost.plugin": "Eklenti",
    // src/lib/components/settings/PluginSettingsForm.svelte
    "pluginSettingsForm.backToPlugins": "Eklentilere dön",
    "pluginSettingsForm.settings": "{pluginName} ayarları",
    "pluginSettingsForm.thisPluginHasNoSettings": "Bu eklentinin ayarı yok.",
    "pluginSettingsForm.moveUp": "Yukarı taşı",
    "pluginSettingsForm.moveDown": "Aşağı taşı",
    "pluginSettingsForm.removeRow": "Satırı kaldır",
    // src/lib/components/settings/PluginsSettings.svelte
    "pluginsSettings.tabPlugins": "Eklentiler",
    "pluginsSettings.tabThemes": "Temalar",
    "pluginsSettings.back": "← Geri",
    "pluginsSettings.syncYourEnabledPluginsSettingsTo":
        "Etkin eklentilerini ve ayarlarını Matrix hesabına eşitle (yoksa cihaz başına). Çekme, hiçbir şey çalışmadan önce neyin değişeceğini gösterir.",
    "pluginsSettings.pushToAccount": "Hesaba gönder",
    "pluginsSettings.pullFromAccount": "Hesaptan çek",
    "pluginsSettings.thisPullWill": "Bu çekme şunları yapacak:",
    "pluginsSettings.couldNotInstall":
        "Uygulandı, ama bu eklentiler yüklenemedi: {join}",
    "pluginsSettings.enable": "Etkinleştir: {join}",
    "pluginsSettings.disable": "Devre dışı bırak: {join}",
    "pluginsSettings.updateSettingsFor": "Ayarları güncelle: {join}",
    "pluginsSettings.setAutoUpdate": "Otomatik güncellemeyi ayarla: {value}",
    "pluginsSettings.setPerPluginAutoUpdate":
        "Eklenti başına otomatik güncellemeyi ayarla: {join}",
    "pluginsSettings.notInstalledOnThisDeviceInstall":
        "Bu cihazda yüklü değil (Gözat'tan yükle, sonra tekrar çek): {join}",
    "pluginsSettings.nothingToChangeAlreadyInSync":
        "Değişecek bir şey yok; zaten eşit.",
    "pluginsSettings.apply": "Uygula",
    "pluginsSettings.installed": "Yüklendi",
    "pluginsSettings.noPluginsInstalled": "Yüklü eklenti yok.",
    "pluginsSettings.needsUpdate": "Güncelleme gerekli",
    "pluginsSettings.updateToV": "v{value} sürümüne güncelle",
    "pluginsSettings.updating": "Güncelleniyor...",
    "pluginsSettings.update": "Güncelleştir",
    "pluginsSettings.pluginSettings": "Eklenti ayarları",
    "pluginsSettings.enable2": "{name} eklentisini etkinleştir",
    "pluginsSettings.working": "Çalışıyor...",
    "pluginsSettings.syncPlugins": "Eklentileri eşitle",
    "pluginsSettings.disableAllPlugins": "Tüm eklentileri devre dışı bırak",
    "pluginsSettings.autoUpdatePlugins": "Eklentileri otomatik güncelle",
    "pluginsSettings.automaticallyPullNewerVersionsOfRepo":
        "Depo eklentilerinin yeni sürümlerini otomatik çek.",
    "pluginsSettings.pushedYourPluginSetToYour":
        "Eklenti kümeni hesabına gönderdin.",
    "pluginsSettings.pushFailed": "Gönderme başarısız.",
    "pluginsSettings.pullFailed": "Çekme başarısız.",
    "pluginsSettings.appliedTheSyncedPluginSet":
        "Eşitlenmiş eklenti kümesi uygulandı.",
    "pluginsSettings.updateFailed": "Güncelleme başarısız.",

    // src/lib/components/messages/PollBody.svelte
    "pollBody.finalResults": "Son sonuçlar",
    "pollBody.livePoll": "Canlı anket",
    "pollBody.resultsAreRevealedWhenThePoll":
        "Sonuçlar anket bittiğinde açıklanır",
    "pollBody.chooseUpTo": "· en fazla {maxSelections} seç",
    "pollBody.selected": "seçildi",
    "pollBody.submitting": "Gönderiliyor…",
    "pollBody.submitVote": "Oy gönder",
    "pollBody.votesAreHidden": "Oylar gizli",
    "pollBody.savingVote": "· oy kaydediliyor…",
    "pollBody.closeThisPoll": "Bu anket kapatılsın mı?",
    "pollBody.closing": "Kapatılıyor…",
    "pollBody.closePoll": "Anketi kapat",
    "pollBody.pollUnsupportedFormat": "[Anket - desteklenmeyen biçim]",
    "pollBody.failedToSubmitVote": "Oy gönderilemedi",
    "pollBody.failedToClosePoll": "Anket kapatılamadı",
    "pollBody.voteCount": "{count, plural, one {# oy} other {# oy}}",
    // src/lib/components/ui/Portal.fixture.svelte
    "portal.fixture.hello": "merhaba",
    // src/lib/components/settings/PrivacySafetySettings.svelte
    "privacySafetySettings.privacy": "Gizlilik",
    "privacySafetySettings.privateReadReceipts": "Özel okuma makbuzları",
    "privacySafetySettings.editHistory": "Düzenleme geçmişi",
    "privacySafetySettings.editHistoryFull": "Tam geçmişi tut",
    "privacySafetySettings.editHistoryLatest": "Yalnızca son düzenlemeyi tut",
    "privacySafetySettings.editHistoryHidden": "Özgün olanı da gizle",
    "privacySafetySettings.editHistoryFullHint":
        "Düzenlenmiş bir mesajın önceki sürümleri görünür kalır.",
    "privacySafetySettings.editHistoryLatestHint":
        "Önceki sürümler her düzenlemeden sonra silinir.",
    "privacySafetySettings.editHistoryHiddenHint":
        'Önce bir "_" yer tutucusu gönderir, sonra gerçek metinle düzenler. Diğer uygulamalar her mesajı düzenlenmiş olarak gösterir ve bildirimleri "_" gösterebilir.',
    "hiddenHistory.editFailed":
        "Bir mesajın metni gönderilemedi, bu yüzden mesaj kaldırıldı.",
    "hiddenHistory.copyText": "Metni kopyala",
    "privacySafetySettings.sendTypingIndicators": "Yazıyor göstergesi gönder",
    "privacySafetySettings.indexEncryptedRooms":
        "Şifreli odaları bu cihazda dizinle",
    "privacySafetySettings.indexEncryptedRoomsHint":
        "Şifreli odalarının mesajlarının sıkıştırılmış bir kopyasını bu cihazda tutar, böylece arama ve medya listesi onlarda çalışır. Geçmiş arka planda yavaşça alınır. Bunu kapatmak kopyayı siler.",
    "privacySafetySettings.pauseIndexOnMetered":
        "Tarifeli bağlantılarda arka plan dizinlemeyi duraklat",
    "privacySafetySettings.pauseIndexOnMeteredHint":
        "Mobil veri veya Veri Tasarrufu kullanırken geçmişi almak ve dizini diğer cihazlarınla eşitlemek için Wi-Fi beklenir. Her bağlantıda devam etmek için kapat.",
    "privacySafetySettings.backgroundHistoryPrefetch":
        "Oda geçmişini arka planda indir",
    "privacySafetySettings.backgroundHistoryPrefetchHint":
        "Daha eski şifreli mesajları uygulama kapalıyken önceden getirir, böylece arama daha çabuk biter (Android'de yalnızca şarj olurken). Yalnızca uygulama açıkken dizinlemek için kapat.",
    "privacySafetySettings.letOthersInARoomSee":
        "Odandaki diğer kişilerin yazdığını görmesine izin ver. Kimseye söylenmeden yazmak için kapat.",
    "privacySafetySettings.hideYourReadReceiptsFromOther":
        "Okuma makbuzlarını diğer kullanıcılardan gizle. Okunmamış sayıların yine çalışır; sadece başkaları ne kadar okuduğunu göremez.",
    "privacySafetySettings.streamerMode": "Yayıncı modu",
    "privacySafetySettings.streamerModeHint":
        "Hesap kimliğini, e-posta adreslerini ve kurtarma anahtarını, diğer kişilerin profil resimlerini, doğrudan mesaj adlarını ve üye listesi adlarını bulanıklaştırır ve bildirimlerdeki mesaj metnini gizler, böylece yayında özel bir şey görünmez. Yalnızca bu cihazda geçerlidir.",
    "privacySafetySettings.hideFromCapture": "Quark'ı ekran yakalamadan gizle",
    "privacySafetySettings.hideFromCaptureHint":
        "Ekran görüntüleri, ekran kayıtları ve ekran paylaşımları Quark'ın pencerelerinin arkasındakini gösterir, Quark'ı değil, sen yine normal görürsün. Bu ayrıca Quark'ı kendin yakalamanı da engeller. macOS'ta bazı yeni yakalama uygulamaları onu yine görebilir. Yalnızca bu cihazda geçerlidir.",
    "privacySafetySettings.hideMessageTextInNotifications":
        "Bildirimlerde mesaj metnini gizle",
    "privacySafetySettings.notificationsOnThisDeviceSayWho":
        "Bu cihazdaki bildirimler sana kimin mesaj attığını söyler, ama ne dediğini söylemez. Gönderen ve oda adları yine gösterilir. Yalnızca bu cihazda geçerlidir.",
    "privacySafetySettings.gifPickerMedia": "GIF seçici medyası",
    "privacySafetySettings.gifPickerMediaHint":
        'Tenor, GIPHY ve KLIPY bağlantılarından favori GIF\'ler. "Doğrudan" onları bu sitelerden doğrudan yükler, böylece ana sunucunun medyası yavaşken veya kapalıyken çalışmaya devam ederler ve seçiciyi açtığında o siteler IP adresini öğrenir. "Ana sunucu" yalnızca onları yıldızladığında kaydedilen kopyayı yükler. KLIPY arama sonuçları her zaman KLIPY\'den gelir.',
    "privacySafetySettings.gifPickerDirect": "Doğrudan",
    "privacySafetySettings.gifPickerDirectTitle":
        "Favori GIF'leri doğrudan Tenor, GIPHY ve KLIPY'den yükle",
    "privacySafetySettings.gifPickerHomeserver": "Ana sunucu",
    "privacySafetySettings.gifPickerHomeserverTitle":
        "Yalnızca her favoriyle kaydedilen kopyayı yükle",
    "privacySafetySettings.linkPreviewMedia": "Bağlantı önizleme medyası",
    "privacySafetySettings.previewImagesAndVideosUsuallyCome":
        'Sıradan bağlantı önizlemelerindeki resim ve videolar ana sunucun üzerinden gelir. "Tümü" ayrıca YouTube oynatıcılarını, X/Twitter kartlarını ve Tenor, GIPHY ve KLIPY GIF\'lerini doğrudan o sitelerden yükler, böylece IP adresini ve mesajı ne zaman okuduğunu öğrenirler. "Yalnızca ana sunucu" bunları engeller; "Kapalı" sunucunun sunduklarını da engeller. Her iki durumda da etkilenen her önizleme medyasını yüklemek için bir düğme tutar. Bağlantı önizlemesini açma/kapatma anahtarı Mesajlar ve Medya bölümündedir.',
    "privacySafetySettings.blockedUsers": "Engellenen kullanıcılar",
    "privacySafetySettings.hiddenStickerSenders":
        "Çıkartmaları gizlenen gönderenler",
    "privacySafetySettings.all": "Tümü",
    "privacySafetySettings.loadPreviewMediaFromWhereverIt":
        "YouTube, X/Twitter ve GIF gömülülerini de doğrudan o sitelerden yükle",
    "privacySafetySettings.homeserverOnly": "Yalnızca ana sunucu",
    "privacySafetySettings.onlyLoadPreviewMediaYourOwn":
        "Yalnızca kendi ana sunucunun sunduğu önizleme medyasını yükle",
    "privacySafetySettings.off": "Kapalı",
    "privacySafetySettings.neverLoadPreviewMediaAutomatically":
        "Önizleme medyasını asla otomatik yükleme",
    // src/lib/components/settings/ProfileFieldsEditor.svelte
    "profileFieldsEditor.moreAboutYou": "Hakkında daha fazla",
    "profileFieldsEditor.cardPreview": "Kart önizlemesi",
    "profileFieldsEditor.banner": "Banner",
    "profileFieldsEditor.yourBanner": "Banner'ın",
    "profileFieldsEditor.changeBanner": "Banner'ı değiştir",
    "profileFieldsEditor.showWhenIAmInA": "Aramada olduğumu göster",
    "profileFieldsEditor.addsInACallToYour":
        'Sesli aramaya bağlıyken profiline "Aramada" ekler ve ayrıldığında kaldırır.',
    "profileFieldsEditor.pronouns": "Zamirler",
    "profileFieldsEditor.pronounsPlaceholder": "o, o, o",
    "profileFieldsEditor.separateWithCommasMostPreferredFirst":
        "Virgülle ayır, en çok tercih edilen önce.",
    "profileFieldsEditor.status": "Durum",
    "profileFieldsEditor.statusEmoji": "Durum emojisi",
    "profileFieldsEditor.pickAStatusEmoji": "Bir durum emojisi seç",
    "profileFieldsEditor.onHolidayUntilThe23rd": "23'üne kadar tatilde",
    "profileFieldsEditor.statusText": "Durum metni",
    "profileFieldsEditor.bio": "Hakkında",
    "profileFieldsEditor.tellPeopleAboutYourself": "İnsanlara kendinden bahset",
    "profileFieldsEditor.timezone": "Saat dilimi",
    "profileFieldsEditor.timezoneRegion": "Saat dilimi bölgesi",
    "profileFieldsEditor.notSet": "Ayarlanmadı",
    "profileFieldsEditor.timezoneCity": "Saat dilimi şehri",
    "profileFieldsEditor.chooseACity": "Bir şehir seç",
    "profileFieldsEditor.europeLondon": "Europe/London",
    "profileFieldsEditor.useMine": "Benimkini kullan",
    "profileFieldsEditor.usernameColour": "Kullanıcı adı rengi",
    "profileFieldsEditor.usernameColourOnDarkThemes":
        "Koyu temalarda kullanıcı adı rengi",
    "profileFieldsEditor.darkThemes": "koyu temalar",
    "profileFieldsEditor.usernameColourOnLightThemes":
        "Açık temalarda kullanıcı adı rengi",
    "profileFieldsEditor.lightThemes": "açık temalar",
    "profileFieldsEditor.resetToDefault": "Varsayılana sıfırla",
    "profileFieldsEditor.chooseAColour": "Bir renk seç",
    "profileFieldsEditor.oneColourForDarkThemesAnd":
        "Koyu temalar için bir renk, açık temalar için bir renk, böylece adın her şekilde okunabilir kalır.",
    "profileFieldsEditor.links": "Bağlantılar",
    "profileFieldsEditor.label": "Etiket",
    "profileFieldsEditor.linkLabel": "Bağlantı etiketi",
    "profileFieldsEditor.httpsExampleOrg": "https://ornek.org",
    "profileFieldsEditor.linkAddress": "Bağlantı adresi",
    "profileFieldsEditor.removeLink": "Bağlantıyı kaldır",
    "profileFieldsEditor.addLink": "Bağlantı ekle",
    "profileFieldsEditor.saved": "Kaydedildi",
    "profileFieldsEditor.useATimezoneNameLikeEurope":
        "Europe/London gibi bir saat dilimi adı kullan.",
    "profileFieldsEditor.chooseACity2": "Bir şehir seç.",
    "profileFieldsEditor.bannerUploadFailed": "Banner yüklenemedi",
    "profileFieldsEditor.failedToSaveProfileFields":
        "Profil alanları kaydedilemedi",
    // src/lib/components/layout/ProfileFooter.svelte
    "profileFooter.dismiss": "Kapat",
    "profileFooter.switchAccounts": "Hesapları değiştir",
    "profileFooter.unknown": "Bilinmeyen",
    // src/lib/components/settings/PushDiagnostics.svelte
    "pushDiagnostics.pushGateway": "İtme Ağ Geçidi",
    "pushDiagnostics.notificationRelay": "Bildirim aktarıcısı",
    "pushDiagnostics.pushNotificationsAreRelayedThroughThis":
        "İtme bildirimleri bu ağ geçidi üzerinden aktarılır. Hangi odaların ve gönderenlerin sana bildirim göndereceğini görebilir, ama mesaj metnini asla göremez.",
    "pushDiagnostics.warningYourHomeserverIsRoutingThis":
        "Uyarı: ana sunucun bu cihazın itme bildirimlerini farklı bir ağ geçidine ({join}) yönlendiriyor. Bildirim üst verini yukarıdaki değil o ağ geçidi görür.",
    "pushDiagnostics.verifiedYourHomeserverRoutesNotificationsTo":
        "Doğrulandı: ana sunucun bildirimleri bu ağ geçidine yönlendiriyor.",
    "pushDiagnostics.noPushNotificationsAreRegisteredOn":
        "Bu hesapta henüz itme bildirimi kayıtlı değil.",
    // src/lib/components/ui/QrCodeImage.svelte
    "qrCodeImage.couldNotRenderTheVerificationCode":
        "Doğrulama kodu oluşturulamadı.",
    "qrCodeImage.qrCodeForDeviceVerification": "Cihaz doğrulaması için QR kodu",
    // src/lib/components/layout/QuickActions.svelte
    "quickActions.newDm": "Yeni DM",
    "quickActions.createRoomInSpace": "Alanda oda oluştur",
    "quickActions.createNewRoom": "Yeni Oda Oluştur",
    "quickActions.createNewSpace": "Yeni alan oluştur",
    "quickActions.joinRoomByAddress": "Adresle odaya katıl",
    "quickActions.createARoom": "Bir oda oluştur",
    "quickActions.createASpace": "Alan Oluştur",
    "quickActions.newDirectMessage": "Yeni doğrudan mesaj",
    "quickActions.joinARoom": "Bir odaya katıl",
    "quickActions.spaceName": "Alan adı",
    "quickActions.roomName": "Oda adı",
    "quickActions.mySpace": "Alanım",
    "quickActions.optional": "(isteğe bağlı)",
    "quickActions.additionalCreators": "Ek oluşturanlar (oda v12)",
    "quickActions.additionalCreatorsHint":
        "Yeni odanın senin yanında oluşturucusu olacak diğer kullanıcılar. Oda v12'de oluşturucu gücü geri alınamaz.",
    "quickActions.starterRooms": "Bir metin odası ve bir sesli oda ekle",
    "quickActions.starterRoomsHint":
        "Alana davet ettiğin herkes onlara katılabilir.",
    "quickActions.starterTextName": "Genel",
    "quickActions.starterVoiceName": "Ses",
    "quickActions.whatSThisSpaceAbout": "Bu alan ne hakkında?",
    "quickActions.whatSThisRoomAbout": "Bu oda ne hakkında?",
    "quickActions.opensStraightIntoACallMessages":
        "Doğrudan bir aramayla açılır. Mesajlar yine çalışır.",
    "quickActions.enableEncryption": "Şifrelemeyi etkinleştir",
    "quickActions.canTBeTurnedOffLater": "Sonradan kapatılamaz.",
    "quickActions.findSomeoneToMessage": "Mesaj gönderecek birini bul…",
    "quickActions.encryptThisDm": "Bu DM'yi şifrele",
    "quickActions.openTheDm": "DM'yi aç",
    "quickActions.roomAddressOrId": "Oda adresi veya kimliği",
    "quickActions.roomServerCom": "#oda:sunucu.com",
    "quickActions.requestSentYouLlBeAble":
        "İstek gönderildi - birisi seni alınca katılabilirsin.",
    "quickActions.youCanTJoinThisRoom":
        "Bu odaya doğrudan katılamazsın, ama katılmayı isteyebilirsin.",
    "quickActions.requestToJoin": "Erişim iste",
    "quickActions.create": "Oluştur",
    "quickActions.somethingWentWrong": "Bir şeyler ters gitti",
    "quickActions.enterARoomAddressRoomServer":
        "Bir oda adresi (#oda:sunucu.com) veya oda kimliği (!id:sunucu.com) gir",
    "quickActions.couldNotSendTheJoinRequest": "Katılma isteği gönderilemedi",
    // src/lib/stores/joins.svelte.ts, PendingJoins.svelte and the Join dialog
    "joins.lookingUp": "Adres aranıyor…",
    "joins.notFound": "Bu adreste oda bulunamadı",
    "joins.space": "Alan",
    "joins.memberCount":
        "{count, plural, one {{formatted} üye} other {{formatted} üye}}",
    "joins.alreadyJoined": "Bu odadasın zaten",
    "joins.open": "Aç",
    "joins.hintSlow":
        "{name} odasında {count} üye var ve sunucun henüz içinde değil. Katılmak birkaç dakika sürebilir.",
    "joins.hintMaybe":
        "Büyük oda. Sunucun henüz içinde değilse katılmak birkaç dakika sürebilir.",
    "joins.phaseJoining": "Katılınıyor…",
    "joins.phaseLoading": "Oda yükleniyor…",
    "joins.closeHint":
        "Bunu kapatabilirsin. Katılma devam eder ve oda listende görünür.",
    "joins.continueInBackground": "Arka planda devam et",
    "joins.tryAgain": "Yeniden deneyin",
    "joins.joined": "{name} odasına katıldın",
    "joins.timedOut":
        "Sunucun katılmayı {elapsed} sonra durdurdu. Büyük odalar sunucunun izin verdiğinden uzun sürebilir. Tekrar dene.",
    "joins.timedOutShort": "Sunucun tarafından {elapsed} sonra durduruldu",
    "joins.failed": "Bu odaya katılınamadı",
    "joins.section": "Katılınıyor",
    "joins.dismiss": "Kapat",
    // src/lib/components/messages/ReactionsViewer.svelte
    "reactionsViewer.title": "İfadeler",
    "reactionsViewer.count": "{count, plural, one {# tepki} other {# tepki}}",
    "reactionsViewer.empty": "Bu mesajda tepki yok.",
    "reactionsViewer.removeYours": "Tepkini kaldır",
    "reactionsViewer.sending": "gönderiliyor…",
    "reactionsViewer.couldNotRemove": "Tepkin kaldırılamadı.",
    // src/lib/components/messages/ReactorPopover.svelte
    "reactorPopover.more": "+{overflow} daha",
    "reactorPopover.reactedWith": "{label} ile tepki verdi",
    "reactorPopover.userList": "Kullanıcı listesi",
    // src/lib/components/messages/RenameAttachmentDialog.svelte
    "renameAttachmentDialog.editAttachment": "Eki düzenle",
    "renameAttachmentDialog.filename": "Dosya adı",
    "renameAttachmentDialog.playAsGif": "GIF olarak oynat",
    "renameAttachmentDialog.playAsGifHint":
        "GIF gibi sessiz ve döngülü oynatır.",
    "renameAttachmentDialog.markSpoiler": "Spoiler olarak işaretle",
    "renameAttachmentDialog.markSpoilerHint":
        "Biri tıklayana kadar resmi bir kapak altında gizler.",
    "renameThreadDialog.nameThread": "Konuyu adlandır",
    "renameThreadDialog.renameThread": "Konuyu yeniden adlandır",
    "renameThreadDialog.threadName": "Konu adı",
    "renameThreadDialog.everyoneInTheRoomSeesIt":
        "Odadaki herkes bu adı Quark'ta görür. Diğer Matrix uygulamaları göstermez.",
    "renameThreadDialog.removeName": "Adı kaldır",
    "renameThreadDialog.couldNotSaveTheName": "Ad kaydedilemedi",
    // src/lib/components/layout/RoomDirectory.svelte
    "roomDirectory.exploreRooms": "Odaları keşfet",
    "roomDirectory.onYourHomeserver": "ana sunucunda",
    "roomDirectory.publicRooms": "Herkese açık odalar {value}",
    "roomDirectory.rooms": "· ~{totalEstimate} oda",
    "roomDirectory.searchRooms": "Odalarda ara…",
    "roomDirectory.serverOptional": "Sunucu (isteğe bağlı)",
    "roomDirectory.search": "Ara",
    "roomDirectory.noRoomsFound": "Oda bulunamadı.",
    "roomDirectory.space": "Alan",
    "roomDirectory.open": "Aç",
    "roomDirectory.knockOnly": "Yalnızca kapıyı çalma",
    "roomDirectory.requestToJoin": "Erişim iste",
    "roomDirectory.requested": "İstendi",
    "roomDirectory.somethingWentWrong": "Bir şeyler ters gitti",
    // src/lib/components/layout/RoomInfoBody.svelte
    "roomInfo.policiesTitle": "Oda ilkeleri",
    "roomInfo.policyServer": "İlke sunucusu: {server}",
    "roomInfo.aclBlocked": "Engellenen sunucular: {servers}",
    "roomInfo.aclOnly": "Yalnızca bu sunucular: {servers}",
    "roomInfo.aclNoneAllowed": "Hiçbir sunucuya izin verilmiyor",
    "roomInfo.aclIpBlocked": "IP adresi sunucuları engellendi",
    // src/lib/components/layout/RoomHeaderOverflowMenu.svelte
    "roomHeaderOverflowMenu.moreRoomOptions": "Diğer oda seçenekleri",
    "roomHeaderOverflowMenu.unread": "okunmamış",
    "roomHeaderOverflowMenu.badgeThreads":
        "{count, plural, one {{badge} okunmamış bahsetme} other {{badge} okunmamış bahsetme}}",
    "roomHeaderOverflowMenu.badgePinned":
        "{count, plural, one {{badge} sabitlenmiş mesaj} other {{badge} sabitlenmiş mesaj}}",
    "roomHeaderOverflowMenu.badgeNotifications":
        "{count, plural, one {{badge} okunmamış bildirim} other {{badge} okunmamış bildirim}}",
    "roomHeaderOverflowMenu.badgeMedia":
        "{count, plural, one {{badge} öğe} other {{badge} öğe}}",
    "roomHeaderOverflowMenu.badgeMembers":
        "{count, plural, one {{badge} üye} other {{badge} üye}}",
    // src/lib/components/layout/RoomList.svelte
    "roomList.doneReordering": "Yeniden sıralama bitti",
    "roomList.reorderRooms": "Odaları yeniden sırala",
    "roomList.spaceSettings": "Alan Ayarları",
    "roomList.sortDmsBy": "DM'leri şuna göre sırala",
    "roomList.dmSortRecent": "Son mesaj",
    "roomList.dmSortUnread": "Okunmamış önce",
    "roomList.dmSortOnline": "Çevrimiçi önce",
    "roomList.dmSortName": "Ad (A–Z)",
    "roomList.sortRoomsBy": "Odaları şuna göre sırala",
    "roomList.roomSortManual": "Varsayılan sıra",
    "roomList.roomSortRecent": "Son mesaj",
    "roomList.roomSortUnread": "Okunmamış önce",
    "roomList.roomSortMentions": "Bahsedilenler önce",
    "roomList.roomSortName": "Ad (A–Z)",
    "roomList.roomSortCreatedOldest": "Oluşturma tarihi (en eski önce)",
    "roomList.roomSortCreatedNewest": "Oluşturma tarihi (en yeni önce)",
    "roomList.searchMessages": "Mesajlarda Ara",
    "roomList.pendingInvites": "Bekleyen Davetler",
    "roomList.inVoice": "{name} - seste",
    "roomList.orderValue": "Sıra değeri",
    "roomList.roomSettings": "Oda ayarları",
    "roomList.favourites": "Favoriler",
    "roomList.channels": "Odalar",
    "roomList.rooms": "Odalar",
    "roomList.lowPriority": "Düşük Öncelikli",
    "roomList.browseRooms": "Odalara Gözat",
    "roomList.members": "{numMembers} üye",
    "roomList.requested": "İstendi",
    "roomList.cancelRequest": "İsteği iptal et",
    "roomList.youCanTJoinThisRoom":
        "Bu odaya doğrudan katılamazsın - bunun yerine katılmayı iste?",
    "roomList.notNow": "Şimdi değil",
    "roomList.requestToJoin": "Erişim iste",
    "roomList.muted": "Sessiz",
    "roomList.directMessages": "Doğrudan Mesajlar",
    "roomList.previewYou": "Sen: {text}",
    "roomList.search": "Odalarda ara",
    "roomList.oldRooms": "Eski odalar",
    "roomList.filterPlaceholder": "Bir oda bul",
    "roomList.filterNoMatches": "Eşleşen oda yok",
    "roomList.filterClear": "Temizle",
    "roomList.previewSender": "{name}: {text}",
    "roomList.conversations": "Sohbetler",
    "roomList.noRoomsYet": "Henüz oda yok",
    "roomList.emptyCategory": "Oda yok",
    "roomList.copyRoomLink": "Oda Bağlantısını Kopyala",
    "roomList.markAsRead": "Okundu olarak işaretle",
    "roomList.markAsUnread": "Okunmamış olarak işaretle",
    "roomList.addToSpace": "Alana Ekle",
    "roomList.clickAgainToLeave": "Ayrılmak için tekrar tıkla",
    "roomList.clickAgainToLeaveLastMember":
        "Tek üye sensin, bu yüzden ayrıldıktan sonra kimse katılamaz. Ayrılmak için tekrar tıkla",
    "roomList.leaveRoom": "Odadan ayrıl",
    "roomList.couldNotSendTheJoinRequest": "Katılma isteği gönderilemedi",
    "roomList.orderMustBeBetween0And":
        "Sıra 0 ile 1 arasında olmalı - bunun yerine {value} kullanıldı.",
    "roomList.failedToSetOrder": "Sıra ayarlanamadı",
    // src/lib/components/layout/RoomMediaPanel.svelte
    "roomMediaPanel.jumpToMessage": "Mesaja git",
    "roomMediaPanel.media": "Medya",
    "roomMediaPanel.closeMediaPanel": "Medya panelini kapat",
    "roomMediaPanel.media2": "Medya ({length}{value})",
    "roomMediaPanel.files": "Dosyalar ({length}{value})",
    "roomMediaPanel.tryAgain": "Yeniden deneyin",
    "roomMediaPanel.play": "{name} - oynat",
    "roomMediaPanel.video": "Video",
    "roomMediaPanel.audio": "Ses",
    "roomMediaPanel.file": "Dosya",
    "roomMediaPanel.decryptingMedia": "Medyanın şifresi çözülüyor",
    "roomMediaPanel.decryptingMedia2": "Medyanın şifresi çözülüyor...",
    "roomMediaPanel.mediaCouldNotBeLoaded": "Medya yüklenemedi",
    "roomMediaPanel.couldNotLoadThisMedia": "Bu medya yüklenemedi.",
    "roomMediaPanel.noMediaFoundInTheLast":
        "Son birkaç yüz mesajda medya bulunamadı.",
    "roomMediaPanel.noFilesFoundInTheLast":
        "Son birkaç yüz mesajda dosya bulunamadı.",
    "roomMediaPanel.noImagesOrVideosInThis":
        "Bu odada henüz resim veya video yok.",
    "roomMediaPanel.noFilesInThisRoomYet": "Bu odada henüz dosya yok.",
    "roomMediaPanel.couldNotLoadMedia": "Medya yüklenemedi.",
    "roomMediaPanel.couldNotLoadMoreMedia": "Daha fazla medya yüklenemedi.",
    "roomMediaPanel.failedToDownloadAttachment": "Ek indirilemedi",
    "roomMediaPanel.gridView": "Izgara görünümü",
    "roomMediaPanel.listView": "Liste görünümü",
    "roomMediaPanel.viewMode": "Görünüm modu",
    "roomMediaPanel.contentType": "İçerik türü",
    "roomMediaPanel.sortBy": "Sırala",
    "roomMediaPanel.sortByDate": "Tarih (en yeni önce)",
    "roomMediaPanel.sortByName": "İsim (A–Z)",
    "roomMediaPanel.sortBySize": "Boyut (en büyük önce)",
    "roomMediaPanel.filter": "Filtre",
    "roomMediaPanel.filterPlaceholder": "İsim veya türe göre filtrele...",
    "roomMediaPanel.unknownDate": "Bilinmeyen tarih",
    "roomMediaPanel.download": "İndir",
    "roomMediaPanel.openInGallery": "Galeride aç",
    "roomMediaPanel.unnamedRoom": "İsimsiz oda",

    // src/lib/components/layout/RoomSettings.svelte
    "roomSettings.closeSettings": "Ayarları kapat",
    "roomSettings.backToSettings": "Ayarlara dön",
    "roomSettings.settings": "{name} - Ayarlar",
    "roomSettings.roomAvatar": "Oda avatarı",
    "roomSettings.roomName": "Oda adı",
    "roomSettings.saved": "Kaydedildi!",
    "roomSettings.saveChanges": "Değişiklikleri Kaydet",
    "roomSettings.advanced": "Gelişmiş",
    "roomSettings.spaceId": "Alan kimliği",
    "roomSettings.roomId": "Oda ID",
    "roomSettings.copied": "Kopyalandı!",
    "roomSettings.roomVersionV": "Oda sürümü: v{getVersion}",
    "roomSettings.upgradeRoom": "Odayı yükselt…",
    "roomSettings.thisCreatesANewRoomOn":
        "Bu, v{recommendedVersion} sürümünde yeni bir oda oluşturur ve bunu değiştirilmiş olarak işaretler. Üyeler yeni odaya yönlendirilir.",
    "roomSettings.upgrading": "Yükseltiliyor…",
    "roomSettings.upgradeRoom2": "Odayı yükselt",
    "roomSettings.additionalCreators": "Ek oluşturanlar (oda v12)",
    "roomSettings.additionalCreatorsHint":
        "Yükseltilmiş odanın senin yanında oluşturucusu olacak diğer kullanıcılar. Oda v12'de oluşturucu gücü geri alınamaz.",
    "roomSettings.whoCanJoin": "Kimler katılabilir?",
    "roomSettings.spaceMembersAnyoneInCanJoin":
        "Alan üyeleri - {parentSpaceNames} içindeki herkes katılabilir",
    "roomSettings.spaceMembersAnyoneInTheParent":
        "Alan üyeleri - üst alandaki herkes katılabilir",
    "roomSettings.messageHistory": "Mesaj Geçmişi",
    "roomSettings.disappearingMessages": "Kendini Yok Eden Mesajlar",
    "roomSettings.disappearingOff": "Kapalı",
    "roomSettings.disappearing24h": "24 saat",
    "roomSettings.disappearing7d": "7 gün",
    "roomSettings.disappearing90d": "90 gün",
    "roomSettings.disappearingHint":
        "Mesajlar bu süre sonra otomatik silinir. Sunucu desteği gerektirir (MSC3026).",
    "roomSettings.guestAccess": "Misafir Erişimi",
    "roomSettings.allowGuestsToJoinWithoutAn":
        "Misafirlerin hesapsız katılmasına izin ver",
    "roomSettings.guestsAreAnonymousAccountsTheHomeserver":
        "Misafirler ana sunucunun istek üzerine oluşturduğu anonim hesaplardır. Birçok sunucu misafir kaydını tamamen kapatır, bu durumda bunun etkisi olmaz.",
    "roomSettings.discoverability": "Keşfedilebilirlik",
    "roomSettings.addresses": "Adresler",
    "roomSettings.loadingAddresses": "Adresler yükleniyor…",
    "roomSettings.noAddressesYet": "Henüz adres yok.",
    "roomSettings.main": "Ana",
    "roomSettings.remove": "{alias} kaldır",
    "roomSettings.mainAddress": "Ana adres",
    "roomSettings.noMainAddress": "Ana adres yok",
    "roomSettings.set": "Ayarla",
    "roomSettings.myRoom": "odam",
    "roomSettings.serverAccessControl": "Sunucu erişim denetimi",
    "roomSettings.policyServer": "İlke sunucusu",
    "roomSettings.policyServerNone": "Yok",
    "roomSettings.policyServerHint":
        "Ana sunucular bu odadaki her mesajı onaylaması için bu sunucuya sorar. Kurallarını onu çalıştıran belirler.",
    "roomSettings.controlWhichHomeserversMayParticipateIn":
        "Bu odaya hangi ana sunucuların katılabileceğini denetle. Joker karakterler:",
    "roomSettings.matchesAnyCharacters": "her karakterle eşleşir,",
    "roomSettings.matchesOneDeniedServersAreRemoved":
        "bir karakterle eşleşir. Engellenen sunucular bu oda için federasyondan çıkarılır.",
    "roomSettings.noServerAclIsSetAll":
        "Sunucu ACL'si ayarlanmadı. Tüm sunucular katılabilir.",
    "roomSettings.allowedServersOnePerLine":
        "İzin verilen sunucular (satır başına bir tane)",
    "roomSettings.deniedServersOnePerLine":
        "Engellenen sunucular (satır başına bir tane)",
    "roomSettings.allowServersIdentifiedByARaw":
        "Ham IP adresiyle tanımlanan sunuculara izin ver",
    "roomSettings.saveServerAcl": "Sunucu ACL'sini kaydet",
    "roomSettings.youDoNotHavePermissionTo":
        "Bu odanın sunucu ACL'sini düzenleme iznin yok.",
    "roomSettings.appliesToTheSpaceAndAll":
        "Alan ve tüm odaları için geçerlidir.",
    "roomSettings.notificationLevel": "Bildirim düzeyi",
    "roomSettings.encryption": "Şifreleme",
    "roomSettings.encrypted": "Şifrelenmiş",
    "roomSettings.notEncrypted": "Şifrelenmemiş",
    "roomSettings.messagesInThisRoomAreEnd":
        "Bu odadaki mesajlar uçtan uca şifreli. Bu kapatılamaz.",
    "roomSettings.roomKey": "Oda anahtarı",
    "roomSettings.resetRoomKey": "Oda anahtarını sıfırla",
    "roomSettings.resetRoomKeyHint":
        "Burada insanlar mesajlarını okuyamıyorsa, bu sonraki mesajının yeni bir anahtar kullanmasını ve onu odadaki her oturumla yeniden paylaşmasını sağlar.",
    "roomSettings.couldNotResetRoomKey": "Oda anahtarı sıfırlanamadı",
    "roomSettings.enableEncryption": "Şifrelemeyi etkinleştir",
    "roomSettings.typeToConfirm":
        "Onaylamak için {ENABLE_ENCRYPTION_CONFIRM_PHRASE} yaz",
    "roomSettings.enabling": "Etkinleştiriliyor…",
    "roomSettings.powerLevelRequiredForEachAction":
        "Her işlem için gereken güç seviyesi (0–100).",
    "roomSettings.nameAnyThread": "Herhangi bir konuyu adlandır",
    "roomSettings.joinCallsVoiceVideo": "Aramalara katıl (sesli/video)",
    "roomSettings.perm.groupMessages": "Mesajlar",
    "roomSettings.perm.groupCalls": "Aramalar ve konum",
    "roomSettings.perm.groupRoom": "Oda ayarları",
    "roomSettings.perm.groupModeration": "Üyeler ve moderasyon",
    "roomSettings.perm.groupDefaults": "Genel varsayılanlar",
    "roomSettings.perm.groupCustom": "Özel olay türleri",
    "roomSettings.perm.sendMessages": "Mesajları gönder",
    "roomSettings.perm.sendStickers": "Çıkartma gönder",
    "roomSettings.perm.react": "Tepki ekle",
    "roomSettings.perm.redactOwn": "Kendi mesajlarını ve tepkilerini sil",
    "roomSettings.perm.createPolls": "Anket oluştur",
    "roomSettings.perm.votePolls": "Anketlerde oy ver",
    "roomSettings.perm.endPolls": "Anketleri bitir",
    "roomSettings.perm.nameThreads": "Kendi konularını adlandır",
    "roomSettings.perm.offerFiles": "Doğrudan dosya aktarımı öner",
    "roomSettings.perm.ringCalls": "Arama başlatırken üyeleri çaldır",
    "roomSettings.perm.disconnectFromCall":
        "Başkalarının arama bağlantısını kes",
    "roomSettings.perm.liveLocation": "Canlı konum paylaş",
    "roomSettings.perm.roomName": "Adı değiştir",
    "roomSettings.perm.roomTopic": "Başlığı değiştir",
    "roomSettings.perm.roomAvatar": "Avatarı değiştir",
    "roomSettings.perm.roomAddresses": "Adresleri değiştir",
    "roomSettings.perm.joinRules": "Kimlerin katılabileceğini değiştir",
    "roomSettings.perm.historyVisibility": "Geçmiş görünürlüğünü değiştir",
    "roomSettings.perm.guestAccess": "Misafir erişimini değiştir",
    "roomSettings.perm.encryption": "Şifrelemeyi etkinleştir",
    "roomSettings.perm.powerLevels": "İzinleri ve rolleri değiştir",
    "roomSettings.perm.serverAcl": "Sunucu erişim listesini değiştir",
    "roomSettings.perm.pins": "Mesajları sabitle",
    "roomSettings.perm.spaceChildren": "Bu alandaki odaları yönetin",
    "roomSettings.perm.roleTags": "Rol etiketlerini düzenle",
    "roomSettings.perm.mentionGroups": "Bahsetme gruplarını yönet",
    "roomSettings.perm.emotes": "İfadeleri ve çıkartmaları yönet",
    "roomSettings.perm.soundboard": "Ses panosunu yönet",
    "roomSettings.perm.upgrade": "Odayı güncelle",
    "roomSettings.perm.invite": "Üye davet et",
    "roomSettings.perm.kick": "Üyeleri at",
    "roomSettings.perm.ban": "Üyeleri yasakla",
    "roomSettings.perm.redactOthers": "Başkalarının mesajlarını sil",
    "roomSettings.perm.usersDefault": "Varsayılan üye seviyesi",
    "roomSettings.perm.eventsDefault": "Diğer olaylar",
    "roomSettings.perm.eventsDefaultHint":
        "Yukarıda kendi seviyesi olmayan her durum dışı olay türü.",
    "roomSettings.perm.stateDefault": "Diğer ayar değişiklikleri",
    "roomSettings.perm.stateDefaultHint":
        "Yukarıda kendi seviyesi olmayan her durum olay türü.",
    "roomSettings.perm.inherited": "Varsayılan",
    "roomSettings.perm.mixed": "karışık",
    "roomSettings.perm.mixedHint":
        "Bu olay türlerinin seviyeleri farklı. Bunu değiştirmek hepsini ayarlar.",
    "roomSettings.perm.useDefault": "Varsayılanı kullan",
    "roomSettings.perm.encryptedLocked":
        "Burada şifreli, bu yüzden Mesaj gönder'i izler.",
    "roomSettings.perm.encryptedNote":
        "Bu oda şifreli. Sunucu çoğu mesajı yalnızca şifreli olay olarak görür, bu yüzden çıkartmalar, anketler, konu adları ve dosya önerileri Mesaj gönder'i izler. Tepkiler ve silmeler şifreli değildir ve kendi seviyelerini korur.",
    "roomSettings.perm.customHint":
        "Örneğin bir bot veya başka bir istemcinin gönderdiği başka herhangi bir olay türü için seviye ayarla.",
    "roomSettings.perm.customTypePlaceholder":
        "Olay türü, ör. com.example.event",
    "roomSettings.perm.addCustom": "Ekle",
    "roomSettings.perm.removeCustom": "Kaldır",
    "roomSettings.perm.customTypeEmpty": "Bir olay türü gir",
    "roomSettings.perm.customTypeInvalid": "Olay türleri boşluk içeremez",
    "roomSettings.perm.customTypeTooLong": "Bu olay türü çok uzun",
    "roomSettings.perm.customTypeExists":
        "Bu olay türünün zaten bir seviyesi var",
    "roomSettings.invite": "Davet et",
    "roomSettings.searchMembers": "Üyelerde ara…",
    "roomSettings.banned": "Yasaklananlar ({length})",
    "roomSettings.pendingJoinRequests": "Bekleyen katılma istekleri ({length})",
    "roomSettings.deny": "Reddet",
    "roomSettings.approve": "Onayla",
    "roomSettings.unban": "Yasağı Kaldır",
    "roomSettings.noBannedMembers": "Yasaklanmış üye yok",
    "roomSettings.you": " (sen)",
    "roomSettings.setRole": "Rol ayarla…",
    "roomSettings.admin100": "Yönetici (100)",
    "roomSettings.moderator50": "Moderatör (50)",
    "roomSettings.member0": "Üye (0)",
    "roomSettings.roleTags": "Rol etiketleri",
    "roomSettings.roleTagsHint":
        "Her güç seviyesi için gösterilen ad, renk ve simge (MSC3949). Etiketi olmayan seviyeler en yakın alt seviyeyi kullanır.",
    "roomSettings.roleTagLevel": "Güç düzeyi",
    "roomSettings.roleTagName": "İsim",
    "roomSettings.roleTagColor": "Renk",
    "roomSettings.roleTagIcon": "Simge (emoji)",
    "roomSettings.roleTagPickEmoji": "Emoji seç",
    "roomSettings.roleTagUploadIcon": "Resim yükle",
    "roomSettings.roleTagRemoveIcon": "Simgeyi kaldır",
    "roomSettings.addRoleTag": "Etiket ekle",
    "roomSettings.removeRoleTag": "Etiketi kaldır",
    "roomSettings.saveRoleTags": "Etiketleri kaydet",
    "roomSettings.roleTagsSaved": "Rol etiketleri kaydedildi",
    "roomSettings.roleTagsSaveFailed": "Rol etiketleri kaydedilemedi: {error}",
    "roomSettings.roleTagDuplicateLevel":
        "İki etiket {level} güç seviyesini kullanıyor",
    "roomSettings.roleTagNameRequired": "Her etiketin bir adı olmalı",
    "roomSettings.roleTagLevelInvalid": "Güç seviyesi bir tam sayı olmalı",
    "roomSettings.roleTagClearColor": "Rengi temizle",
    "roomSettings.customLevel": "Özel ({level})",
    "roomSettings.roleTagsUsingDefaults":
        "Bu odada henüz etiket yok; varsayılan olanlar gösteriliyor.",
    "roomSettings.muted1": "Sessize alındı (-1)",
    "roomSettings.kick": "At",
    "roomSettings.ban": "Yasakla",
    "roomSettings.hideThisUserSMessagesEverywhere":
        "Bu kullanıcının mesajlarını her yerde gizle (hesabında saklanır)",
    "roomSettings.setThe": "Sıralama düzenini denetlemek için her alt odada",
    "roomSettings.fieldOnEachChildRoomTo":
        "alanını ayarla (sözlük sırası). Oluşturma zamanına göre sıralamak için boş bırak.",
    "roomSettings.suggested": "Önerilen",
    "roomSettings.removeSuggestedHint": "Önerilen ipucunu kaldır",
    "roomSettings.markAsSuggested": "Önerilen olarak işaretle",
    "roomSettings.unsuggest": "Önerme",
    "roomSettings.suggest": "Öner",
    "roomSettings.order": "order",
    "roomSettings.removeFromSpace": "Alandan kaldır",
    "roomSettings.noChildRooms": "Alt oda yok",
    "roomSettings.useYourGlobalNotificationSettings":
        "Genel bildirim ayarlarını kullan.",
    "roomSettings.allMessages": "Tüm mesajlar",
    "roomSettings.notifyForEveryMessage": "Her mesaj için bildir.",
    "roomSettings.mentionsOnly": "Yalnızca Bahsetmeler",
    "roomSettings.notifyOnlyForMentionsAndKeywords":
        "Yalnızca @bahsetmeler ve anahtar sözcükler için bildir.",
    "roomSettings.neverNotify": "Asla bildirme.",
    "roomSettings.failedToUpdateNotifications": "Bildirimler güncellenemedi.",
    "roomSettings.failedToEnableEncryption": "Şifreleme etkinleştirilemedi",
    "roomSettings.failedToSave": "Kaydedilemedi",
    "roomSettings.uploadFailed": "Yükleme Başarısız",
    "roomSettings.failedToUpgradeRoom": "Oda güncelleme başarısız",
    "roomSettings.failedToSaveServerAcl": "Sunucu ACL'si kaydedilemedi",
    "roomSettings.ephemeralNotSupported":
        "Bu sunucu kendini yok eden mesajları desteklemiyor (MSC3026).",
    "roomSettings.couldNotChangeVisibility": "Görünürlük değiştirilemedi",
    "roomSettings.couldNotLoadThisRoomS": "Bu odanın adresleri yüklenemedi",
    "roomSettings.couldNotAddThatAddress": "Bu adres eklenemedi",
    "roomSettings.thisAddressIsPublishedAsOne":
        "Bu adres odanın adreslerinden biri olarak yayımlanmış ve yayımdan kaldırma iznin yok, bu yüzden kaldırılamaz. Bir oda yöneticisine danış.",
    "roomSettings.couldNotRemoveThatAddress": "Bu adres kaldırılamadı",
    "roomSettings.couldNotSetTheMainAddress": "Ana adres ayarlanamadı",
    "roomSettings.failed": "Başarısız",
    "roomSettings.muted": "Sessiz",
    "roomSettings.admin": "Yönetici",
    "roomSettings.moderator": "Moderatör",
    "roomSettings.member": "Üye",
    "roomSettings.creatorLabel": "Oluşturan",
    "roomSettings.failedToUpdateSuggestion": "Öneri güncellenemedi",
    "roomSettings.listThisRoomInTheServerDirectory":
        "Bu odayı sunucu dizininde listele",
    "roomSettings.listThisSpaceInTheServerDirectory":
        "Bu alanı sunucu dizininde listele",
    "roomSettings.listsTheRoomByIdBeingFound":
        "Odayı kimliğiyle listeler. Adla bulunmak için ayrıca yayımlanmış bir adres gerekir - aşağıda bir tane ekle.",
    "roomSettings.listsTheSpaceByIdBeingFound":
        "Alanı kimliğiyle listeler. Adla bulunmak için ayrıca yayımlanmış bir adres gerekir - aşağıda bir tane ekle.",
    "roomSettings.aPublishedAddressLetsPeopleFindRoom":
        "Yayımlanmış bir adres, insanların bu odayı kimlik yerine adla bulup katılmasını sağlar.",
    "roomSettings.aPublishedAddressLetsPeopleFindSpace":
        "Yayımlanmış bir adres, insanların bu alanı kimlik yerine adla bulup katılmasını sağlar.",
    "roomSettings.chooseHowThisRoomNotifiesYou":
        "Bu odanın sana nasıl bildireceğini seç.",
    "roomSettings.chooseHowThisSpaceNotifiesYou":
        "Bu alanın sana nasıl bildireceğini seç.",
    // src/lib/components/layout/ScreenSharePicker.svelte
    "screenSharePicker.chooseWhatToShare": "Ne paylaşacağını seç",
    "screenSharePicker.noPreview": "Önizleme yok",
    "screenSharePicker.screens": "Ekranlar",
    "screenSharePicker.windows": "Pencereler",
    "screenSharePicker.quality": "Kalite: {quality}",
    "screenSharePicker.audio": "Ses",
    "screenSharePicker.audioAuto":
        "Pennerin uygulaması veya bir ekranın tüm sesi",
    "screenSharePicker.audioSystemExceptQuark": "Quark dışındaki tüm ses",
    "screenSharePicker.audioSystem": "Tüm sistem sesi",
    "screenSharePicker.audioApps": "Uygulamalar",
    "screenSharePicker.audioNone": "Ses yok",
    // src/lib/components/layout/ScreenShareQualityChips.svelte
    "screenShareQualityChips.resolution": "Çözünürlük",
    "screenShareQualityChips.frameRate": "Kare hızı",
    "screenShareQualityChips.fps": "{f} FPS",
    "screenShareQualityChips.videoCodec": "Video codec'i",
    "screenShareQualityChips.hw": "HW",
    "screenShareQualityChips.codecHardware": "Grafik kartında kodlanır",
    "screenShareQualityChips.codecSoftware": "İşlemcinde kodlanır",
    "screenShareQualityChips.codecHint":
        "Kameran ve ekran paylaşımın için. Yalnızca aramadaki herkesin oynatabildiği codec'ler listelenir.",
    "screenShareQualityChips.codecBackupHint":
        "Aramadaki biri {codec} oynatamıyor, bu yüzden ona daha fazla yükleme gerektiren bir H.264 kopyası gidiyor.",
    "screenShareQualityChips.codecEncryptedFallbackHint":
        "Bu şifreli aramadaki biri {picked} oynatamıyor, bu yüzden o ayrılana kadar {current} gönderiyorsun.",
    "screenShareQualityChips.bitrate": "En yüksek bit hızı",
    "screenShareQualityChips.bitrateUpTo": "En fazla",
    "screenShareQualityChips.bitrateCapHint":
        "Hedef değil sınır: paylaşım yalnızca görüntünün ihtiyacı olanı ve bağlantının taşıyabildiğini, bu değere kadar kullanır.",
    "screenShareQualityChips.bitrateAuto": "Otomatik",
    "screenShareQualityChips.bitrateAutoHint":
        "Sınır yok: paylaşım bağlantının şu anda taşıdığını gönderir ve bağlantı dolduğunda veya bir izleyici geride kaldığında geri çekilir.",
    "screenShareQualityChips.bitrateAutoNow":
        "Yükleme hızın şu anda yaklaşık {upload} taşıyor.",
    "screenShareQualityChips.bitrateAutoUnknown":
        "Video gönderirken yükleme hızın canlı olarak izlenir.",
    "screenShareQualityChips.bitrateAutoOverridden":
        "Girdiğin yükleme hızına, {upload} değerine sabitlenir.",
    "screenShareQualityChips.uploadOverrideCapHint":
        "İsteğe bağlı. Paylaşımı altında tutmak için yükleme hızını gir; bağlantıyı izlemek için boş bırak.",
    "screenShareQualityChips.uploadOverride": "Yükleme hızı (Mbps)",
    "screenShareQualityChips.uploadOverrideAuto": "Otomatik",
    "screenShareQualityChips.kbps": "{n} kbps",
    "screenShareQualityChips.mbps": "{n} Mbps",
    "screenShareQualityChips.nativeCapture": "Windows yakalama yardımcısı",
    "screenShareQualityChips.nativeCaptureHint":
        "Paylaşımı tarayıcı dışında yakalar ve kodlar, böylece yoğun bir oyun onu takırdatmaz. Bir sonraki paylaşım için geçerli olur.",
    "screenShareQualityChips.obsCapture": "OBS oyun yakalama",
    "screenShareQualityChips.obsCaptureBusy":
        "OBS oyun yakalama dosyaları indiriliyor...",
    "screenShareQualityChips.obsCaptureSource":
        "OBS Studio 33.0.3 oyun yakalama dosyalarını (GPL-2.0-or-later) kullanır, OBS'nin GitHub sürümünden indirilir.",
    "screenShareQualityChips.obsCaptureLicense": "Lisans",
    "screenShareQualityChips.obsCaptureSourceCode": "Kaynak kodu",
    "screenShareQualityChips.obsCaptureSourceArchive": "Kaynak arşivi",
    "screenShareQualityChips.borderlessCapture": "Kenarlıksız pencere yakalama",
    "screenShareQualityChips.borderlessCaptureHint":
        "Windows 10'da paylaşılan pencerelerin etrafındaki sarı kenarlığı gizler. Daha fazla CPU kullanır ve biraz gecikme ekler.",
    "screenShareQualityChips.obsCaptureHelp":
        "OBS Studio'nun oyun yakalama dosyalarını kullanır. Hile önleme bunu OBS oyun yakalama gibi ele almalıdır, ama Quark engellenmeyeceğini veya işaretlenmeyeceğini garanti edemez. Riski sana ait.",
    "screenShareQualityChips.obsCaptureFailed":
        "OBS oyun yakalama ayarlanamadı. Bağlantını kontrol et ve tekrar dene.",
    "screenShareQualityChips.shareSystemAudio": "Sistem sesini paylaş",
    "screenShareQualityChips.appliesToNextShare":
        "Bir sonraki paylaşım için geçerli",
    "screenShareQualityChips.shareSystemAudioAppliesToNext":
        "Sistem sesini paylaş (bir sonraki paylaşım için geçerli)",
    // src/lib/components/layout/ScreenShareQualityPopover.svelte
    "screenShareQualityPopover.screenShareQuality": "Ekran paylaşımı kalitesi",
    // src/lib/components/settings/SecuritySettings.svelte
    "securitySettings.showingTheLastReadingThatLoaded":
        "Yüklenen son okumayı gösteriyor - güncel olmayabilir.",
    "securitySettings.securityEncryption": "Güvenlik ve Şifreleme",
    "securitySettings.setUpRecoverySoYourCross":
        "Kurtarmayı ayarla ki çapraz imzalama kimliğin ve şifreli mesaj geçmişin her cihazda çıkış yapmana rağmen korunsun.",
    "securitySettings.verification": "Doğrulama",
    "securitySettings.loadingEncryptionStatus": "Şifreleme durumu yükleniyor…",
    "securitySettings.encryptionStatusUnknownOnThisSession":
        "Bu oturumda şifreleme durumu bilinmiyor.",
    "securitySettings.recoveryKeyId": "Kurtarma anahtarı kimliği:",
    "securitySettings.setUpRecovery": "Kurtarmayı ayarla",
    "securitySettings.approveOnAccountPageHint":
        "Sunucun bunu hesap sayfasında onaylamanı isteyebilir.",
    "securitySettings.approveOnAccountPage": "Hesap sayfanda onayla",
    "securitySettings.approveOnAccountPageBody":
        "Sunucun bu değişikliğe izin vermeni istiyor. Hesap sayfanı aç, kriptografik kimliğini sıfırlamayı onayla, sonra buraya dönüp devam et.",
    "securitySettings.approveOnAccountPageRetry":
        "Sunucu onayı henüz görmedi. Hesap sayfanda onayla, sonra devam et.",
    "securitySettings.openAccountPage": "Hesap sayfasını aç",
    "securitySettings.iVeApprovedIt": "Onayladım",
    "securitySettings.weLlCreateA": "Bir oluşturacağız",
    "securitySettings.recoveryKey": "Kurtarma anahtarı",
    "securitySettings.aOneTimeCodeThatUnlocks":
        "- şifreli geçmişinin kilidini açan ve yeni oturumları doğrulayan tek kullanımlık bir kod. Bir şifre yöneticisi gibi güvenli bir yerde sakla; yalnızca bir kez gösterilir ve senin için kurtaramayız.",
    "securitySettings.confirmYourAccountPasswordToCreate":
        "Şifreleme anahtarlarını oluşturmak için hesap şifreni doğrula.",
    "securitySettings.accountPassword": "Hesap şifresi",
    "securitySettings.alsoLetMeUnlockWithA":
        "Ayrıca seçtiğim bir parolayla kilidi açmama izin ver (isteğe bağlı - kurtarma anahtarın yine çalışır ve yine gösterilir).",
    "securitySettings.recoveryPassphrase": "Kurtarma parolası",
    "securitySettings.atLeastCharactersWeCanT":
        "En az {MIN_PASSPHRASE_LENGTH} karakter. Senin için sıfırlayamayız.",
    "securitySettings.settingUp": "Ayarlanıyor…",
    "securitySettings.continue": "Devam Et",
    "securitySettings.saveYourRecoveryKey": "Kurtarma anahtarını kaydet",
    "securitySettings.thisIsShown": "Bu",
    "securitySettings.onlyOnce": "yalnızca bir kez",
    "securitySettings.storeItNowWithoutItYou":
        " gösterilir. Şimdi sakla - oturumlarına erişimini kaybedersen şifreli geçmişini onun olmadan kurtaramazsın.",
    "securitySettings.copied": "Kopyalandı",
    "securitySettings.copyKey": "Anahtarı kopyala",
    "securitySettings.youCanAlsoUnlockWithThe":
        "Seçtiğin parolayla da kilidi açabilirsin. Anahtarı yine de tut - parolayı unutursan tek giriş yolu o.",
    "securitySettings.iVeSavedMyRecoveryKey":
        "Kurtarma anahtarımı güvenli bir yere kaydettim.",
    "securitySettings.done": "Bitti",
    "securitySettings.keysNotOnServer":
        "Çapraz imzalama anahtarların sunucuya hiç ulaşmadı",
    "securitySettings.keysNotOnServerHint":
        "Bu oturum onları kurtarmayı ayarlarken oluşturdu, ama yükleme bitmedi, bu yüzden hiçbir oturumun birbirini doğrulayamaz. Bunu düzeltmek için şimdi yükle.",
    "securitySettings.uploadKeys": "Anahtarları yükle",
    "securitySettings.couldNotUploadKeys": "Anahtarların yüklenemedi",
    "securitySettings.recoveryIsSetUp": "Kurtarma ayarlandı",
    "securitySettings.yourCrossSigningKeysAndA":
        "Çapraz imzalama anahtarların ve bir anahtar yedeği sunucuda güvenle saklanıyor, kurtarma anahtarınla korunuyor.",
    "securitySettings.recoveryIsNotSetUp": "Kurtarma ayarlanmadı",
    "securitySettings.thisAccountHasNoRecoveryKey":
        "Aşağıdaki adımı bitirene kadar bu hesabın kurtarma anahtarı ve anahtar yedeği yok.",
    "securitySettings.lostYourRecoveryKeyResetRecovery":
        "Kurtarma anahtarını mı kaybettin? Kurtarmayı sıfırla",
    "securitySettings.resettingCreatesA": "Sıfırlama bir",
    "securitySettings.new": "yeni",
    "securitySettings.recoveryKeyAndReplacesYourCurrent":
        "kurtarma anahtarı oluşturur ve mevcut yedeğini değiştirir. Eski kurtarma anahtarın çalışmayı durdurur ve diğer oturumların yeniden doğrulanması gerekebilir. Bunu yalnızca geçerli anahtarını kaybettiysen yap.",
    "securitySettings.yourOldRecoveryKeyAndBackup":
        "Eski kurtarma anahtarın ve yedeğin sıfırlandı, ama yeni kurtarma oluşturulamadı. Şimdi ayarlamayı bitir - bitirene kadar mesajların yeni bir oturumda kurtarılamaz.",
    "securitySettings.working": "Çalışıyor…",
    "securitySettings.finishSettingUpRecovery": "Kurtarmayı ayarlamayı bitir",
    "securitySettings.confirmYourAccountPasswordToReset":
        "Kurtarmayı sıfırlamak için hesap şifreni doğrula.",
    "securitySettings.resetting": "Sıfırlanıyor…",
    "securitySettings.resetCreateNewKey": "Sıfırla ve yeni anahtar oluştur",
    "securitySettings.messageHistoryBackup": "Mesaj geçmişi yedeği",
    "securitySettings.verifyThisSessionRestoreHistory":
        "Bu oturumu doğrula ve geçmişi geri yükle",
    "securitySettings.recoveryKey2": "Kurtarma anahtarı",
    "securitySettings.passphrase": "Parola",
    "securitySettings.enterYour":
        "Bu oturumu doğrulamak ve şifreli mesaj geçmişini geri yüklemek için",
    "securitySettings.recoveryPassphrase2": "kurtarma parolanı",
    "securitySettings.toVerifyThisSessionAndRestore": "gir.",
    "securitySettings.offlineMessages": "Çevrimdışı mesajlar",
    "securitySettings.offlineMessagesOn": "Açık",
    "securitySettings.offlineMessagesOff": "Kapalı",
    "securitySettings.offlineMessagesHelp":
        "Sunucunda bir yedek oturum tutar, böylece yeni bir oturum açış tüm oturumların çevrimdışıyken gönderilen mesajları okuyabilir.",
    "securitySettings.turnOnOfflineMessages": "Çevrimdışı mesajları açmak için",
    "securitySettings.enterYourToTurnOnOffline":
        "Bu oturumu doğrulamak ve şifreli mesaj geçmişini geri yüklemek için",
    "securitySettings.toTurnOnOfflineMessages": "çevrimdışı mesajları aç.",
    "securitySettings.offlineMessagesTurnedOn": "Çevrimdışı mesajlar açık.",
    "securitySettings.offlineMessagesFailed":
        "Çevrimdışı mesajlar açılamadı. Sonra tekrar dene.",
    "securitySettings.thisSessionIsNowVerified": "Bu oturum artık doğrulandı",
    "securitySettings.encryptedHistoryRestored": "Şifreli geçmiş geri yüklendi",
    "securitySettings.couldNotSetUpRecovery": "Kurtarma ayarlanamadı",
    "securitySettings.couldNotResetRecovery": "Kurtarma sıfırlanamadı",
    "securitySettings.couldNotFinishSettingUpRecovery":
        "Kurtarma ayarlamayı bitiremedim",
    "securitySettings.couldNotVerifyThisSession": "Bu oturum doğrulanamadı",
    "securitySettings.recoveryUsesAccountPassword":
        "Kurtarmayı yeni cihazlarında hesap şifren açacak. Kaydetmen gereken bir kurtarma anahtarı yok.",
    "securitySettings.useSeparateRecoveryKey":
        "Bunun yerine ayrı bir kurtarma anahtarı kullan (gelişmiş)",
    "securitySettings.useAccountPasswordForRecovery":
        "Kurtarma için hesap şifremi kullan",
    "securitySettings.useAccountPasswordForRecoveryHint":
        "Yeni cihazların geçmişinin kilidini hesap şifrenle açmasını sağlar. Mesajların ve doğrulanmış cihazların korunur.",
    "securitySettings.accountPasswordNowUnlocksRecovery":
        "Artık yeni cihazlarda kurtarmayı hesap şifren açıyor.",
    "securitySettings.switchToAccountPasswordWarning":
        "Mevcut kurtarma anahtarın artık çalışmayacak. Yeni cihazlarda kurtarmayı hesap şifren açacak.",
    "securitySettings.currentRecoveryKey": "Mevcut kurtarma anahtarı",
    "securitySettings.currentRecoveryKeyHint":
        "Bu oturumun kilidi henüz açık değil. Değişikliğe izin vermek için mevcut kurtarma anahtarını bir kez gir.",
    "securitySettings.couldNotUpdateRecovery": "Kurtarma güncellenemedi",
    // src/lib/components/settings/ServerSettings.svelte
    "serverSettings.scanningServer": "Sunucu taranıyor…",
    "serverSettings.what": "Sunucunun",
    "serverSettings.advertisesItemsMarkedUnknownArenT":
        "duyurdukları. “Bilinmiyor” olarak işaretlenen öğeler sunucu tarafından duyurulmaz ve yalnızca kullanıldığında algılanır.",
    "serverSettings.accountMessaging": "Hesap ve mesajlaşma",
    "serverSettings.voiceVideoCallingMatrixrtc":
        "Sesli / görüntülü arama (MatrixRTC)",
    "serverSettings.server": "Sunucu",
    "serverSettings.latestSpecVersion": "En son belirtim sürümü",
    "serverSettings.defaultRoomVersion": "Varsayılan oda sürümü",
    "serverSettings.advertisedFeatures": "Duyurulan özellikler ({length})",
    "serverSettings.supported": "Destekleniyor",
    "serverSettings.notSupported": "Desteklenmiyor",
    "serverSettings.unknown": "Bilinmeyen",
    "serverSettings.changePassword": "Şifre Değiştir",
    "serverSettings.changeDisplayName": "Görünen adı değiştir",
    "serverSettings.changeAvatar": "Avatarı değiştir",
    "serverSettings.manageEmailsPhoneNumbers":
        "E-postaları / telefon numaralarını yönet",
    "serverSettings.threads": "Konular",
    "serverSettings.privateReadReceipts": "Özel okuma makbuzları",
    "serverSettings.sfuDiscoveryRtcFoci": "SFU keşfi (rtc_foci)",
    "serverSettings.delayedEventsCallCleanup":
        "Gecikmeli olaylar (arama temizliği)",
    "serverSettings.failedToReadServerCapabilities":
        "Sunucu yetenekleri okunamadı",
    // src/lib/components/settings/SessionSettings.svelte
    "sessionSettings.sessionName": "Oturum adı",
    "sessionSettings.current": "Geçerli",
    "sessionSettings.rename": "Yeniden adlandır",
    "sessionSettings.signOut": "Çıkış yapılsın mı?",
    "sessionSettings.signOut2": "Çıkış yap",
    "sessionSettings.manageAtProvider": "Yönet",
    "sessionSettings.confirmYourAccountPasswordToSign":
        "Bu oturumdan çıkış yapmak için hesap şifreni doğrula.",
    "sessionSettings.accountPassword": "Hesap şifresi",
    "sessionSettings.signingOut": "Çıkış yapılıyor…",
    "sessionSettings.encryption": "Şifreleme",
    "sessionSettings.active": "Etkin",
    "sessionSettings.unavailable": "kullanılamıyor",
    "sessionSettings.thisDeviceSKey": "Bu cihazın anahtarı",
    "sessionSettings.loadingDeviceKey": "Cihaz anahtarı yükleniyor…",
    "sessionSettings.endToEndEncryptionCouldNot":
        "Bu oturumda uçtan uca şifreleme başlatılamadı. Şifreli odalar yer tutucu gösterecek.",
    "sessionSettings.encryptNewDirectMessages":
        "Yeni doğrudan mesajları şifrele",
    "sessionSettings.newDmsYouStartAreEncrypted":
        "Başlattığın yeni DM'ler varsayılan olarak şifrelidir. Mevcut DM'ler değişmez. İstemcileri şifrelemeyi desteklemeyen kişilere mesaj atıyorsan bunu kapat.",
    "identityChange.own":
        "Çapraz imzalama anahtarların değişti. Şifreli mesajlara güvenmeden önce bu oturumu tekrar doğrula veya cihazlarını sıfırlayıp yeniden imzala.",
    "identityChange.other":
        "{user} kişisinin çapraz imzalama kimliği değişti. Yeni kimliği kabul edene kadar ona giden şifreli mesajlar bekletiliyor.",
    "identityChange.accept": "Yeni kimliği kabul et",
    "identityChange.withdraw": "Doğrulamayı iptal et",
    "identityChange.dismiss": "Kimlik uyarısını kapat",
    "sessionSettings.excludeInsecureDevices":
        "Çapraz imzalanmamış cihazları hariç tut",
    "sessionSettings.excludeInsecureDevicesHelp":
        "Mesaj anahtarlarını yalnızca sahibinin çapraz imzaladığı cihazlarla paylaş ve yalnızca onlardan gelen mesajları göster (MSC4153). Çapraz imzalanmamış cihazlardan gelen mesajlar şifresi çözülemedi olarak görünür.",
    "sessionSettings.onlySendToVerifiedDevices":
        "Yalnızca doğrulanmış cihazlara gönder",
    "sessionSettings.refuseToEncryptMessagesForSessions":
        "Doğrulamadığın oturumlar için mesajları şifrelemeyi reddet. Mesajlarını hiç almazlar - kendi doğrulanmamış oturumların dahil. Varsayılan olarak kapalı.",
    "sessionSettings.devicesCurrentlySignedInToThis":
        "Şu anda bu hesapta oturum açmış cihazlar.",
    "sessionSettings.refreshing": "Yenileniyor…",
    "sessionSettings.refresh": "Yenile",
    "sessionSettings.loadingSessions": "Oturumlar yükleniyor…",
    "sessionSettings.otherSessions": "Diğer oturumlar {value}",
    "sessionSettings.noOtherSessionsYouReOnly":
        "Başka oturum yok - yalnızca burada oturum açtın.",
    "sessionSettings.failedToLoadSessions": "Oturumlar yüklenemedi",
    "sessionSettings.failedToRenameSession": "Oturum yeniden adlandırılamadı",
    "sessionSettings.failedToSignOutSession": "Oturumdan çıkılamadı",
    "sessionSettings.couldNotStartVerification": "Doğrulama başlatılamadı",
    // src/lib/components/messages/ShareLocationDialog.svelte
    "shareLocationDialog.shareLocation": "Konum paylaş",
    "shareLocationDialog.sendOnce": "Bir kez gönder",
    "shareLocationDialog.shareLive": "Canlı paylaş",
    "shareLocationDialog.locating": "Konum bulunuyor…",
    "shareLocationDialog.useMyCurrentLocation": "Geçerli konumumu kullan",
    "shareLocationDialog.descriptionOptional": "Açıklama (isteğe bağlı)",
    "shareLocationDialog.eGHomeTheCafOn": "ör. Ev, 5. caddedeki kafe…",
    "shareLocationDialog.duration": "Süre",
    "shareLocationDialog.yourLiveLocationIsSharedWith":
        "Canlı konumun, sen durdurana veya süre bitene kadar bu odayla paylaşılır.",
    "shareLocationDialog.sharing": "Paylaşılıyor…",
    "shareLocationDialog.share": "Paylaş",
    "shareLocationDialog.failedToStartLiveLocation":
        "Canlı konum başlatılamadı",
    "shareLocationDialog.failedToShareLocation": "Konum paylaşılamadı",
    // src/lib/components/messages/ShareTargetSheet.svelte
    "shareTargetSheet.fileSWerenTAddedShares":
        "{droppedFiles} dosya eklenmedi. Paylaşımlar en fazla {SHARE_MAX_FILES} dosyaya, her biri {value} MB ve toplamda {value2} MB ile sınırlıdır.",
    "shareTargetSheet.addAMessage": "Bir mesaj ekle…",
    "shareTargetSheet.searchRooms": "Odalarda ara",
    "shareTargetSheet.noJoinedRoomsFound": "Katılımlı oda bulunamadı",
    "shareTargetSheet.send": "Gönder",
    "shareTargetSheet.shareToARoom": "Bir odaya paylaş",
    // src/lib/components/layout/SpaceLandingPanel.svelte
    "homeLanding.title": "Ev",
    "homeLanding.swipeHint":
        "Odalarını görmek için sağa kaydır veya menüye dokun.",
    "homeLanding.links": "Bağlantılar",
    "homeLanding.homeserver.heading": "Ana sunucun",
    "homeLanding.homeserver.url": "Adres",
    "homeLanding.homeserver.software": "Sunucu yazılımı",
    "homeLanding.homeserver.liveKitCalling": "LiveKit arama",
    "homeLanding.homeserver.delayedEvents":
        "Güvenilir aramadan ayrılma (gecikmeli olaylar)",
    "homeLanding.homeserver.slidingSync": "Kayan eşitleme",
    "homeLanding.homeserver.authenticatedMedia": "Doğrulanmış medya",
    "homeLanding.homeserver.signIn": "Oturum açma",
    "homeLanding.homeserver.signInOAuth": "OAuth (yeni nesil kimlik doğrulama)",
    "homeLanding.homeserver.signInPassword": "Şifre",
    "homeLanding.homeserver.moreDetails": "Daha fazla ayrıntı",
    "spaceLandingPanel.subspaces": "Alt alanlar",
    "spaceLandingPanel.yourRooms": "Odaların",
    "spaceLandingPanel.loadingRooms": "Odalar yükleniyor…",
    "spaceLandingPanel.browseRooms": "Odalara gözat",
    "spaceLandingPanel.youHavenTJoinedARoom":
        "{spaceName} alanında henüz bir odaya katılmadın. Başlamak için bir tane seç.",
    "spaceLandingPanel.thereAreNoRoomsInYet":
        "{spaceName} alanında henüz oda yok.",
    "spaceLandingPanel.thisSpace": "bu alan",
    "spaceLandingPanel.couldnTJoinTryItFrom":
        "{value} odasına katılınamadı. Oda listesindeki Odalara Gözat bölümünden dene.",
    "spaceLandingPanel.thatRoom": "o oda",
    // src/lib/components/layout/SpaceSidebar.svelte
    "spaceSidebar.directMessages": "Doğrudan Mesajlar",
    "spaceSidebar.home": "Ev",
    "spaceSidebar.addASpace": "Bir alan ekle",
    "spaceSidebar.exploreRooms": "Odaları keşfet",
    "spaceSidebar.folderColor": "Klasör Rengi",
    "spaceSidebar.createRoomInSpace": "Alanda oda oluştur",
    "spaceSidebar.roomName": "Oda adı",
    "spaceSidebar.myRoom": "odam",
    "spaceSidebar.optional": "(isteğe bağlı)",
    "spaceSidebar.whatSThisRoomAbout": "Bu oda ne hakkında?",
    "spaceSidebar.opensStraightIntoACallMessages":
        "Doğrudan bir aramayla açılır. Mesajlar yine çalışır.",
    "spaceSidebar.create": "Oluştur",
    "spaceSidebar.addExistingRoomToSpace": "Mevcut odayı alana ekle",
    "spaceSidebar.noRoomsAvailableToAdd": "Eklenecek oda yok.",
    "spaceSidebar.spaceSettings": "Alan Ayarları",
    "spaceSidebar.copySpaceLink": "Alan Bağlantısını Kopyala",
    "spaceSidebar.markAsRead": "Okundu olarak işaretle",
    "spaceSidebar.createRoom": "Oda oluştur",
    "spaceSidebar.addExistingRoom": "Mevcut odayı ekle",
    "spaceSidebar.removeFromFolder": "Klasörden kaldır",
    "spaceSidebar.newFolder": "Yeni Klasör",
    "spaceSidebar.clickAgainToLeave": "Ayrılmak için tekrar tıkla",
    "spaceSidebar.clickAgainToLeaveLastMember":
        "Tek üye sensin, bu yüzden ayrıldıktan sonra kimse bu alana katılamaz. Ayrılmak için tekrar tıkla",
    "spaceSidebar.leaveSpace": "Alandan ayrıl",
    "spaceSidebar.setColor": "Rengi Ayarla",
    "spaceSidebar.dissolveFolder": "Klasörü Dağıt",
    "spaceSidebar.somethingWentWrong": "Bir şeyler ters gitti",
    "spaceSidebar.folder": "Klasör",
    "pinnedRooms.pinToSidebar": "Kenar çubuğuna sabitle",
    "pinnedRooms.unpinFromSidebar": "Kenar çubuğundan sabitlemeyi kaldır",
    "pinnedRooms.saveFailed": "Sabitlenmiş odalar güncellenemedi. Tekrar dene.",
    "spaceSidebar.liveBadge": "CANLI",
    "spaceSidebar.inVoiceCount": "Seste {count} kişi",
    "spaceSidebar.moreParticipants": "+{count} daha",
    "spaceSidebar.expandSubspaces": "Alt alanları genişlet",
    "spaceSidebar.collapseSubspaces": "Alt alanları daralt",
    "spaceSidebar.dropRoomHere": "Odayı buraya bırak",
    "spaceSidebar.moveRoomToSpace": "Odayı bu alana taşı",
    "starredMessages.title": "Yıldızlı Mesajlar",
    "starredMessages.empty": "Henüz yıldızlı mesaj yok",
    "starredMessages.emptyDesc":
        "Bir mesaja uzun basıp Yıldızla diyerek buraya kaydedin.",
    "starredMessages.unstar": "Yıldızı kaldır",

    // src/lib/components/layout/Splash.svelte
    "splash.restoringSession": "Oturum geri yükleniyor…",
    // src/lib/components/ui/StickerPicker.svelte
    "stickerPicker.searchStickers": "Çıkartmalarda ara…",
    "stickerPicker.searchStickers2": "Çıkartmalarda ara",
    "stickerPicker.noStickerPacksAvailable":
        "Kullanılabilir çıkartma paketi yok",
    "stickerPicker.myStickers": "Çıkartmalarım",
    "stickerPicker.myStickers2": "Çıkartmalarım",
    "stickerPicker.openEmoteSettings": "Çıkartma paketi ekle veya oluştur",
    // src/lib/components/settings/ThemeColorEditor.svelte
    "themeColorEditor.themeColors": "Tema renkleri",
    "themeColorEditor.presetName": "Hazır ayar adı",
    "themeColorEditor.savePreset": "Hazır ayarı kaydet",
    "themeColorEditor.import": "İçe Aktar",
    "themeColorEditor.pasteThemeCode": "Tema kodunu yapıştır",
    "themeColorEditor.copyCurrentPresetToClipboard":
        "Geçerli hazır ayarı panoya kopyala",
    "themeColorEditor.copied": "Kopyalandı!",
    "themeColorEditor.presets": "Hazır ayarlar",
    "themeColorEditor.delete": "Silinsin mi?",
    "themeColorEditor.confirmDelete": "{name} silmeyi doğrula",
    "themeColorEditor.rename": "Yeniden adlandır",
    "themeColorEditor.delete2": "{name} sil",
    "themeColorEditor.builtInPresetsAreReadOnly":
        "Yerleşik hazır ayarlar salt okunurdur. Özelleştirmek için çoğalt:",
    "themeColorEditor.duplicateToCustomize": "Özelleştirmek için çoğalt",
    "themeColorEditor.colors": "Renkler",
    "themeColorEditor.backgrounds": "Arka planlar",
    "themeColorEditor.resetToDefault": "Varsayılana sıfırla",
    "themeColorEditor.text": "Metin",
    "themeColorEditor.accentsSemantics": "Vurgular ve anlamlar",
    "themeColorEditor.presence": "Mevcudiyet",
    "themeColorEditor.details": "Ayrıntılar",
    "themeColorEditor.contrastWarnings": "Karşıtlık uyarıları",
    "themeColorEditor.messageDisplay": "Mesaj görünümü",
    "themeColorEditor.savedOnThisDeviceOnlyNot":
        "Yalnızca bu cihazda kaydedildi. Hesabın genelinde eşitlenmez.",
    "themeColorEditor.interfaceScale": "Arayüz ölçeği: %{percent}",
    "themeColorEditor.messageTextScale": "Mesaj metni boyutu: %{percent}",
    "themeColorEditor.messageTextScaleHint":
        "Yalnızca sohbet mesajlarını ve mesaj oluşturucuyu ölçekler.",
    "themeColorEditor.scalesAllTextAndSpacingAcross":
        "Uygulama genelinde tüm metni ve boşlukları ölçekler.",
    "themeColorEditor.font": "Yazı tipi",
    "themeColorEditor.custom": "Özel - {customFontName}",
    "themeColorEditor.replaceCustomFont": "Özel yazı tipini değiştir…",
    "themeColorEditor.uploadCustomFont": "Özel yazı tipi yükle…",
    "themeColorEditor.themeFont": "Tema yazı tipi",
    "themeColorEditor.themeCss": "Tema CSS'i",
    "themeColorEditor.themeCssHint":
        "Paylaşılan tema bağlantıları ve eşitlenen temalarla taşınır. Bağlantılar, içe aktarmalar ve harici yazı tipleri veya resimler çıkarılır.",
    "themeColorEditor.themeCssRemoved":
        "Bazı kurallar çıkarılacak: harici kaynak yüklüyorlar veya CSS eksik.",
    "themeCss.migrated":
        "Özel CSS'in “{name}” temasına taşındı (Ayarlar > Görünüm > tema düzenleyici).",
    "themeCss.migratedPartly":
        "Özel CSS'in “{name}” temasına taşındı (Ayarlar > Görünüm > tema düzenleyici). Harici kaynak yükleyen kurallar çıkarıldı.",
    "themeCss.migrateDropped":
        "Eski özel CSS'in bir temaya taşınamadı çünkü yalnızca harici kaynak yüklüyor veya okunamıyor. Yine de bu cihazda tutuluyor.",
    "themeCss.migrateTooLarge":
        "Eski özel CSS'in bir temaya taşınamayacak kadar büyük, bu yüzden bu cihazda bırakıldı.",
    "themeCss.migratedName": "Temam",
    "themeColorEditor.themeCssRecovery":
        "Bir kural Quark'ı kullanılamaz hale getirirse, tema CSS'ini kapatıp geri girmek için adrese ?nocustomcss ekleyerek aç.",
    "themeColorEditor.themeFontHint":
        "Tema koduyla taşınır. Temayı kaydettiğinde kendi sunucuna kaydedilir.",
    "themeColorEditor.chooseFont": "Yazı tipi seç",
    "themeColorEditor.saveFont": "Yazı tipini kaydet",
    "themeColorEditor.removeFont": "Yazı tipini kaldır",
    "themeColorEditor.fontReadyToSave": "{name} hazır. Kaydettiğinde yüklenir.",
    "themeColorEditor.fontInUse": "Geçerli yazı tipi: {name}",
    "themeColorEditor.fontTooLarge":
        "Yazı tipi dosyaları en fazla 2 MB olmalıdır.",
    "themeColorEditor.fontUnavailable":
        "Bu yazı tipi bu cihazda yüklenemedi: {reason}",
    "themeColorEditor.fontLoadTimedOut":
        "Tarayıcı bu yazı tipini yüklemeyi hiç bitirmedi. iPhone ve iPad'deki Lockdown Modu özel yazı tiplerini engeller.",
    "themeColorEditor.fontNotAFont":
        "Bu dosya kullanılabilir bir yazı tipi değil.",
    "themeColorEditor.fontUnsupportedType":
        "Bir .woff2, .woff, .ttf veya .otf yazı tipi seç.",
    "themeColorEditor.fontUploadFailed": "Yazı tipi yüklenemedi. Tekrar dene.",
    "themeColorEditor.woff2TtfOrOtfUpTo":
        "En fazla 10 MB boyutunda .woff2, .ttf veya .otf. Yalnızca bu cihazda saklanır.",
    "themeColorEditor.theQuickBrownFoxJumpsOver":
        "Pijamalı hasta yağız şoföre çabucak güvendi.",
    "themeColorEditor.cannotSavePreset": "Hazır ayar kaydedilemedi",
    "themeColorEditor.notAValidThemeCode": "Geçerli bir tema kodu değil",
    "themeColorEditor.imported": "İçe aktarıldı",
    "themeColorEditor.fromRepo": "{repo} deposundan (v{version})",
    "themeCode.applyTheme": "Temayı uygula",
    "themeCode.applied": "{name} teması uygulandı",
    "themeCode.undo": "Geri al",
    "themeCode.placeholder": "[Quark teması: {name}]",
    "themeCode.placeholderUnnamed": "[Quark teması]",
    "themeRepo.apply": "Uygula",
    "themeRepo.fetchFailed": "Tema indirilemedi (HTTP {status}).",
    "themeRepo.invalidTheme": "Bu tema dosyası geçerli değil.",
    "themeRepo.notInstalled": "Bu tema artık yüklü değil.",
    "themeRepo.updateHint":
        "Bu temayı depodaki v{version} sürümüyle değiştirir. Yerel düzenlemeler kaybolur.",
    "themeRepo.updated": "{name} teması v{version} sürümüne güncellendi.",
    "themeColorEditor.cannotImportPreset": "Hazır ayar içe aktarılamadı",
    "themeColorEditor.copy": "{activePresetName} (Kopya)",
    // src/lib/components/layout/ThreadPanel.svelte
    "threadPanel.thread": "Konu",
    "threadPanel.collapseThread": "Konuyu daralt",
    "threadPanel.expandThread": "Konuyu genişlet",
    "threadPanel.closeThread": "Konuyu kapat",
    "threadPanel.noRepliesYetStartTheThread":
        "Henüz yanıt yok. Konuyu aşağıda başlat.",
    "threadPanel.loadOlderReplies": "Daha eski yanıtları yükle",
    // src/lib/components/layout/ThreadsListPanel.svelte
    // src/lib/components/ui/ChannelTypeIcon.svelte (ZDMB channel types)
    "bridgedChannels.voice": "Ses kanalı",
    "bridgedChannels.stage": "Sahne kanalı",
    "bridgedChannels.announcement": "Duyuru kanalı",
    "bridgedChannels.forum": "Forum",
    "bridgedChannels.media": "Medya kanalı",
    "bridgedChannels.privateThread": "Özel konu",
    // src/lib/stores/bridgedThreads.svelte.ts (ZDMB Discord threads)
    "bridgedThreads.joinFailed": "Konuya katılınamadı.",
    "bridgedThreads.joinThread": "Konuya katıl",
    "bridgedThreads.threadRooms": "Konu odaları",
    "bridgedThreads.thread": "Konu",
    "bridgedThreads.goToParent": "{name} odasına git",
    "bridgedThreads.memberCount": "{count, plural, one {# üye} other {# üye}}",
    "threadsListPanel.threads": "Konular",
    "threadsListPanel.closeThreadsPanel": "Konular panelini kapat",
    "threadsListPanel.noThreadsInThisRoomYet": "Bu odada henüz konu yok.",
    "threadsListPanel.youParticipated": "Katıldın",
    "threadsListPanel.unreadMentions": "Okunmamış bahsetmeler",
    "threadsListPanel.unreadReplies": "Okunmamış yanıtlar",
    "threadsListPanel.couldnTLoadThreadsForThis":
        "Bu odanın konuları yüklenemedi.",
    "threadsListPanel.unknownSender": "Bilinmeyen",
    "threadsListPanel.allThreads": "Tüm mesaj dizileri",
    "threadsListPanel.myThreads": "Mesaj dizilerim",
    "threadsListPanel.filterThreads": "Konuları süz",
    "threadsListPanel.noThreadsYouParticipatedIn":
        "Burada henüz bir konu başlatmadın veya yanıtlamadın.",
    // src/lib/components/layout/StorageBanner.svelte
    "storageBanner.outOfStorage":
        "Cihazının depolama alanı doldu. Yer açana kadar Quark mesaj veya şifreleme anahtarı kaydedemez.",
    "storageBanner.lowStorage":
        "Cihazının depolama alanı neredeyse doldu ({free} kaldı). Yakında yer aç, yoksa Quark mesaj veya şifreleme anahtarı kaydedemeyecek.",
    "storageBanner.checkAgain": "Tekrar denetle",
    "storageBanner.dismissLowStorageWarning": "Depolama uyarısını kapat",
    // src/lib/components/layout/InstallBanner.svelte
    "installBanner.text":
        "Quark'ı Ana Ekranına ekle (Paylaş, sonra Ana Ekrana Ekle). Safari, yüklü olmayan sitelerin verilerini bir hafta sonra siler, girişin ve şifreleme anahtarların dahil.",
    "installBanner.dismiss": "Yükleme bildirimini kapat",
    // src/lib/components/layout/UsageLimitBanner.svelte, stores/usageLimits.svelte.ts
    "usageLimits.bannerMau":
        "Ana sunucun aylık etkin kullanıcı sınırına ulaştı, bu yüzden hesabın şu anda mesaj gönderemez veya eşitleyemez.",
    "usageLimits.bannerDisabled":
        "Ana sunucun yöneticisi tarafından devre dışı bırakıldı, bu yüzden hesabın şu anda mesaj gönderemez veya eşitleyemez.",
    "usageLimits.bannerResource":
        "Hesabın ana sunucunda bir kullanım sınırına ulaştı, bu yüzden bazı işlemler şu anda engelli.",
    "usageLimits.bannerMediaQuota":
        "Ana sunucundaki medya yükleme hakkını tükettin. Sıfırlandığında yüklemeler tekrar çalışır.",
    "usageLimits.canUpgrade": "Planını yükseltmek bu sınırı artırır.",
    "usageLimits.learnMore": "Daha fazla bilgi edin",
    "usageLimits.contactAdmin": "Sunucu yöneticisine başvur",
    "usageLimits.dismiss": "Kullanım sınırı uyarısını kapat",
    "usageLimits.toastResource":
        "Bir kullanım sınırına ulaşıldığı için ana sunucun bu hesabı engelliyor.",
    "usageLimits.toastMediaQuota":
        "Yükleme başarısız: medya yükleme sınırına ulaştın.",
    "usageLimits.toastRateLimited":
        "Sunucu medya aktarımlarını sınırlıyor. Biraz sonra tekrar dene.",
    "usageLimits.toastRateLimitedFor":
        "Sunucu medya aktarımlarını sınırlıyor. {seconds} sn sonra tekrar dene.",
    // src/lib/components/layout/UpdateBanner.svelte
    "updateBanner.dismissUpdateNotification": "Güncelleme bildirimini kapat",
    "updateBanner.installFailed": "Yükleme başarısız",
    // src/lib/components/ui/UserPicker.svelte
    "userPicker.remove": "{userId} kaldır",
    "userPicker.searching": "Aranıyor…",
    "userPicker.noMatchingUsers": "Eşleşen kullanıcı yok",
    "userPicker.available":
        "{optionCount, plural, one {# sonuç mevcut} other {# sonuç mevcut}}",
    "userPicker.invite": "{candidateShown} davet et",
    "userPicker.alreadyAdded": "Zaten eklendi",
    "userPicker.alreadyInThisRoom": "Zaten bu odada",
    "userPicker.sendAnInviteToThisExact":
        "Bu tam kullanıcı kimliğine davet gönder",
    "userPicker.noMatchesTypeAFullUser":
        "Eşleşme yok. Dizinin listelemediği birini davet etmek için",
    "userPicker.userServer": "@kullanici:sunucu",
    "userPicker.toInviteSomeoneTheDirectoryDoesn":
        "gibi tam bir kullanıcı kimliği yaz.",
    "userPicker.searchForPeople": "Kişi ara…",
    "userPicker.userSearchFailedYouCanStill":
        "Kullanıcı araması başarısız - yine de tam bir kullanıcı kimliği girebilirsin.",
    // src/lib/components/ui/UserProfileCard.svelte
    "userProfileCard.copyUserId": "Kullanıcı kimliğini kopyala",
    "userProfileCard.copied": "Kopyalandı",
    "userProfileCard.localTime": "Yerel saat {localTime} ({timezone})",
    "userProfileCard.notAMemberOfThisRoom": "Bu odanın üyesi değil",
    "userProfileCard.powerLevel": "Güç seviyesi: {level}",
    "userProfileCard.powerLevelCreator": "Güç seviyesi: Oluşturan",
    "userProfileCard.mutualRooms": "Ortak odalar: {total}",
    "userProfileCard.more": "+{moreCount} daha",
    "userProfileCard.mentionGroups": "Bahsetme grupları",
    "userProfileCard.sessions": "Oturumlar",
    "userProfileCard.sessionsCount": "Oturumlar: {total}",
    "userProfileCard.refreshSessions": "Güncel oturumlarını sunucudan iste",
    "userProfileCard.noKnownSessions":
        "Bu oturum onların hiçbir oturumunu bilmiyor, bu yüzden şifreli mesajlarını okuyamazlar.",
    "userProfileCard.couldNotLoadSessions": "Oturumları yüklenemedi",
    "userProfileCard.keysChanged": "Anahtarlar değişti",
    "userProfileCard.keysChangedHint":
        "Anahtarları değişti olarak işaretlenen bir oturumun bu oturumun alamadığı yeni anahtarları var. Çıkış yapıp yeniden oturum açması gerekebilir.",
    "userProfileCard.opening": "Açılıyor…",
    "userProfileCard.message": "Message",
    "userProfileCard.verifyUser": "Kullanıcıyı Doğrula",
    "userProfileCard.editProfile": "Profili düzenle",
    "userProfileCard.kicking": "Atılıyor…",
    "userProfileCard.confirmKick": "Atma işlemi onaylansın mı?",
    "userProfileCard.kick": "At",
    "userProfileCard.banning": "Yasaklanıyor…",
    "userProfileCard.confirmBan": "Yasaklama onaylansın mı?",
    "userProfileCard.ban": "Yasakla",
    "userProfileCard.couldNotStartVerification": "Doğrulama başlatılamadı",
    "userProfileCard.couldNotCopyToClipboard": "Panoya kopyalanamadı",
    "userProfileCard.couldNotOpenDm": "DM açılamadı",
    "userProfileCard.couldNotKick": "Atılamadı",
    "userProfileCard.couldNotBan": "Yasaklanamadı",
    // src/lib/components/layout/VerificationModal.svelte
    "verificationModal.thisSessionIsNowTrusted":
        "Bu oturuma artık güveniliyor.",
    "verificationModal.theirIdentityIsNowVerified":
        "Kimlikleri artık doğrulandı.",
    "verificationModal.noTrustWasEstablishedYouCan":
        "Hiçbir güven kurulmadı. İstediğin zaman yeniden başlayabilirsin.",
    "verificationModal.didYourOtherSessionJustScan":
        "Diğer oturumun bu kodu yeni mi taradı?",
    "verificationModal.didJustScanThisCode":
        "{otherUserId} bu kodu yeni mi taradı?",
    "verificationModal.onlyConfirmIfYouScannedIt":
        "Yalnızca biraz önce kendin taradıysan onayla.",
    "verificationModal.onlyConfirmIfYouWatchedThem":
        "Yalnızca biraz önce onun taradığını gördüysen onayla.",
    "verificationModal.no": "Hayır",
    "verificationModal.yesIScannedIt": "Evet, taradım",
    "verificationModal.deviceWithThisUser": "bu kullanıcıyla cihaz",
    "verificationModal.confirmTheSameEmojiAppearIn":
        "Aynı emojilerin diğer {value} üzerinde aynı sırada göründüğünü doğrula.",
    "verificationModal.theyDonTMatch": "Eşleşmiyorlar",
    "verificationModal.confirming": "Doğrulanıyor…",
    "verificationModal.theyMatch": "Eşleşiyorlar",
    "verificationModal.verificationCodeForYourOtherSession":
        "Diğer oturumun için doğrulama kodu",
    "verificationModal.verificationCodeFor":
        "{otherUserId} için doğrulama kodu",
    "verificationModal.scanThisWithYourOtherSession":
        "Bunu diğer oturumunla tara.",
    "verificationModal.askThemToScanThisCode": "Bu kodu taramasını iste.",
    "verificationModal.noCodeToShowRightNow": "Şu anda gösterilecek kod yok.",
    "verificationModal.couldNotLoadTheScanner": "Tarayıcı yüklenemedi.",
    "verificationModal.scanAgain": "Tekrar tara",
    "verificationModal.compareAShortListOfEmoji":
        "Doğrulamak için kısa bir emoji listesini karşılaştır veya bir QR kodu kullan.",
    "verificationModal.compareEmoji": "Emojileri karşılaştır",
    "verificationModal.showACodeForTheOther":
        "Diğer tarafın taraması için bir kod göster",
    "verificationModal.scanTheirCodeWithTheCamera":
        "Onların kodunu kamerayla tara",
    "verificationModal.chooseADifferentMethod": "Farklı bir yöntem seç",
    "verificationModal.waitingForTheOtherSideTo":
        "Diğer tarafın onayı bekleniyor…",
    "verificationModal.verifyYourOtherSession": "Diğer oturumunu doğrula",
    "verificationModal.verify": "{value} doğrula",
    "verificationModal.couldNotConfirmTheMatch": "Eşleşme doğrulanamadı",
    "verificationModal.couldNotReportTheMismatch": "Uyuşmazlık bildirilemedi",
    "verificationModal.session": "oturum",
    // src/lib/components/layout/VideoTile.svelte
    "videoTile.watchingCount": "{count} izleyen",
    "videoTile.watchers": "İzliyor",
    "videoTile.noWatchers": "Kimse izlemiyor",
    "videoTile.maybeWatching": "{name} (izliyor olabilir)",
    "videoTile.muteShareAudio": "Ekran paylaşımı sesini kapat",
    "videoTile.unmuteShareAudio": "Ekran paylaşımı sesini aç",
    "videoTile.shareVocalCut": "Paylaşım sesi üzerinde sesleri net tut",
    "videoTile.fullscreen": "Tam ekran",
    "videoTile.exitFullscreen": "Tam ekrandan çık",
    "videoTile.pictureInPicture": "Resim içinde resim",
    "videoTile.exitPictureInPicture": "Resim içinde resimden çık",
    "videoTile.watchStream": "Yayını izle",
    "videoTile.stopWatching": "İzlemeyi durdur",
    // src/lib/components/settings/VoiceAudioSettings.svelte
    "voiceAudioSettings.inputDevice": "Giriş cihazı",
    "voiceAudioSettings.savedMicrophoneNotFoundUsingThe":
        "Kaydedilen mikrofon bulunamadı - geri gelene kadar varsayılan kullanılıyor.",
    "voiceAudioSettings.microphoneLevel": "Mikrofon düzeyi",
    "voiceAudioSettings.stopTest": "Testi durdur",
    "voiceAudioSettings.testMic": "Mikrofonu test et",
    "voiceAudioSettings.outputDevice": "Çıkış cihazı",
    "voiceAudioSettings.chooseOutputDevice": "Çıkış cihazı seç…",
    "voiceAudioSettings.audioOutputIsRoutedByThe":
        "Bu platformda ses çıkışı işletim sistemi tarafından yönlendirilir.",
    "voiceAudioSettings.testSpeaker": "Hoparlörü test et",
    "voiceAudioSettings.callVolume": "Arama ses düzeyi",
    "voiceAudioSettings.incomingCallAudio": "Gelen arama sesi",
    "voiceAudioSettings.incomingCallAudioIfThisMoves":
        "Gelen arama sesi - bu hareket ediyor ama hiçbir şey duymuyorsan seçili çıkış cihazını ve sistem sesini kontrol et.",
    "voiceAudioSettings.voiceProcessing": "Ses işleme",
    "voiceAudioSettings.noiseSuppression": "Gürültü bastırma",
    "voiceAudioSettings.nsFastEnhancer": "FastEnhancer",
    "voiceAudioSettings.nsFastEnhancerHint":
        "Cihazında çalışır ve uygulamayla gelir, bu yüzden indirilecek bir şey yok. Küçük ve istikrarlı: sesini eşit düzeyde tutar. Varsayılan.",
    "voiceAudioSettings.nsFastEnhancerUnsupported":
        "Bu tarayıcı FastEnhancer'ı çalıştıramıyor, bu yüzden bunun yerine RNNoise kullanılıyor.",
    "voiceAudioSettings.nsFastEnhancerTiny": "FastEnhancer Tiny",
    "voiceAudioSettings.nsFastEnhancerTinyHint":
        "CPU'nun yaklaşık üçte birini kullanan daha küçük bir FastEnhancer. Biraz daha az temizler; yine de RNNoise'dan daha istikrarlı.",
    "voiceAudioSettings.noiseSuppressionGpu": "GPU hızlandırma",
    "voiceAudioSettings.noiseSuppressionGpuHint":
        "CPU tasarrufu için gürültü bastırmayı grafik kartında çalıştırır. Yaklaşık 11 ms gecikme ekler. GPU yetişemezse CPU'ya geri döner.",
    "voiceAudioSettings.nsRnnoise": "RNNoise",
    "voiceAudioSettings.nsRnnoiseHint":
        "Cihazında çalışır ve uygulamayla gelir, bu yüzden indirilecek bir şey yok. Küçük ve istikrarlı: sesini eşit düzeyde tutar.",
    "voiceAudioSettings.nsRnnoiseUnsupported":
        "Bu tarayıcı RNNoise'ı çalıştıramıyor, bu yüzden bunun yerine tarayıcının kendi gürültü bastırması kullanılıyor.",
    "voiceAudioSettings.nsDeepFilter": "DeepFilterNet3",
    "voiceAudioSettings.nsPluginHint":
        "Bir eklentiden gelen, cihazında çalışan gürültü giderme. Çalışamadığı her yerde bunun yerine FastEnhancer kullanılır.",
    "voiceAudioSettings.nsPluginUnavailable":
        "Bu gürültü filtresinin eklentisi etkin değil, bu yüzden bunun yerine FastEnhancer kullanılıyor.",
    "voiceAudioSettings.nsPluginCantRun":
        "Bu gürültü filtresi bu cihazda çalışamıyor, bu yüzden bunun yerine FastEnhancer kullanılıyor.",
    "voiceAudioSettings.nsPluginUnsupported":
        "Bu tarayıcı gürültü filtresi eklentilerini çalıştıramıyor, bu yüzden bunun yerine tarayıcının kendi gürültü bastırması kullanılıyor.",
    "voiceAudioSettings.nsPluginMissing": "Eklenti filtresi (etkin değil)",
    "voiceAudioSettings.nsBrowser": "Ağ üzerinden oturum",
    "voiceAudioSettings.nsOff": "Kapalı",
    "voiceAudioSettings.nsDeepFilterHint":
        "Cihazında çalışan yapay zeka gürültü giderme. İlk kullanımda yaklaşık 11 MB indirir.",
    "voiceAudioSettings.nsDeepFilterUnsupported":
        "Bu tarayıcı DeepFilterNet3'ü çalıştıramıyor, bu yüzden bunun yerine tarayıcının kendi gürültü bastırması kullanılıyor.",
    "voiceAudioSettings.nsBrowserHint":
        "Tarayıcının yerleşik gürültü bastırması. Yalnızca sürekli arka plan uğultusunu giderir.",
    "voiceAudioSettings.nsOffHint": "Mikrofonun gürültü gidermeden gönderilir.",
    "voiceAudioSettings.echoCancellation": "Yankı giderme",
    "voiceAudioSettings.autoGainControl": "Otomatik kazanç denetimi",
    "voiceAudioSettings.agcNormalize": "Normalleştir",
    "voiceAudioSettings.agcNormalizeHint":
        "Gelen seslere uygulanan ses düzeyi eşitlemenin aynısı, gürültü gidermeden sonra mikrofonuna uygulanır. Sistem mikrofon ses düzeyine dokunmaz.",
    "voiceAudioSettings.agcQuark": "AGC2",
    "voiceAudioSettings.agcBrowser": "Ağ üzerinden oturum",
    "voiceAudioSettings.agcOff": "Kapalı",
    "voiceAudioSettings.agcQuarkHint":
        "Gürültü gidermeden sonra çalışan WebRTC'nin AGC2'si. Sistem mikrofon ses düzeyine dokunmadan sesini eşitler.",
    "voiceAudioSettings.agcBrowserHint":
        "Tarayıcının yerleşik AGC'si. Sistem mikrofon ses düzeyini değiştirebilir.",
    "voiceAudioSettings.agcOffHint":
        "Mikrofonun sistemin verdiği düzeyde gönderilir.",
    "voiceAudioSettings.normalizeVoices": "Ses düzeylerini eşitle",
    "voiceAudioSettings.normalizeVoicesHint":
        "Sessiz kişilerin sesini otomatik yükseltir, yüksek olanları düşürür, böylece herkesin sesini elle ayarlamana gerek kalmaz.",
    "voiceAudioSettings.normalizeSoundboard":
        "Ses panosu ses düzeylerini eşitle",
    "voiceAudioSettings.normalizeSoundboardHint":
        "Ses panosu seslerini aramalarda benzer yükseklikte çalar, böylece sessiz bir klip duyulur ve yüksek olan kulakları sağır etmez.",
    "voiceAudioSettings.shareVocalCut":
        "Sesleri paylaşılan ses üzerinde net tut",
    "voiceAudioSettings.shareVocalCutHint":
        "Dükkandaki müzik gibi ekran paylaşımı sesinin ve ses panosu seslerinin konuşma frekanslarını düşürür, böylece konuşan kişileri duymak kolaylaşır.",
    "voiceAudioSettings.shareVocalCutOnlyTalking": "Yalnızca biri konuşurken",
    "voiceAudioSettings.shareVocalCutOnlyTalkingHint":
        "Kimse konuşmazken paylaşım sesi tam düzeyde çalar.",
    "voiceAudioSettings.pushToTalk": "Konuşmak için bas ve tut",
    "voiceAudioSettings.pushToTalkHint":
        "Aramalarda mikrofonun yalnızca konuşmak için bas ve tut tuşu basılıyken gönderir.",
    "voiceAudioSettings.pushToTalkNoKey":
        "Konuşmak için bas ve tut özelliğinin çalışması için bir tuş gerekir.",
    "voiceAudioSettings.pushToTalkSetKey":
        "Konuşmak için bas ve tut tuşu ayarla",
    "voiceAudioSettings.camera": "Kamera",
    "voiceAudioSettings.cameraDisabled": "Devre dışı",
    "voiceAudioSettings.mirrorMyCamera": "Kameramı aynala",
    "voiceAudioSettings.flipYourOwnPreviewOthersAlways":
        "Kendi önizlemeni çevir. Başkaları seni her zaman aynalanmamış görür.",
    "voiceAudioSettings.cannotWatch": "İzleyemediğim video",
    "voiceAudioSettings.cannotWatchHint":
        "Bu cihazda hiçbir şey (veya siyah görüntü) göstermeyen codec'leri seç. Aramadaki diğerleri o zaman sana H.264 gönderir. Quark bunu bir akış gelip hiç çözülmediğinde de kendiliğinden doldurur.",
    "voiceAudioSettings.videoCodec": "Video codec'i",
    "voiceAudioSettings.videoCodecHint":
        "Kameran ve ekran paylaşımının hangi biçimde gönderileceği. Otomatik, GPU'nun kodlayabildiği ve aramadaki herkesin oynatabildiği en iyi codec'i seçer. Oynatamayan biri H.264 kopyası alır, bunu aramadan da değiştirebilirsin. Bir sonraki açışında geçerli olur.",
    "voiceAudioSettings.videoCodecAuto": "Otomatik",
    "voiceAudioSettings.adaptiveStream": "Uyarlanabilir video kalitesi",
    "voiceAudioSettings.adaptiveStreamHint":
        "Her videoyu gösterildiği boyutta al ve ekranda olmayan videoyu veya Quark küçültülmüşken videoyu duraklat. Bant genişliği ve kod çözme tasarrufu sağlar. Bir sonraki aramaya katılışında geçerli olur.",
    "voiceAudioSettings.shareSmoothing": "Gelen ekran paylaşımlarını yumuşat",
    "voiceAudioSettings.shareSmoothingHint":
        "Paylaşılan ekranı biraz geride tutar, böylece titrek bir bağlantı takırdayan görüntü veya ileri geri sıçrama olarak görünmez. Aynı miktarda gecikmeye mal olur.",
    "voiceAudioSettings.shareSmoothingOff": "Kapalı",
    "voiceAudioSettings.stopPreview": "Önizlemeyi durdur",
    "voiceAudioSettings.preview": "Önizleme",
    "voiceAudioSettings.callSounds": "Arama sesleri",
    "voiceAudioSettings.playCallSounds": "Arama seslerini çal",
    "voiceAudioSettings.customJoinSounds": "Başkalarının katılma seslerini çal",
    "voiceAudioSettings.customJoinSoundsHint":
        "Biri katıldığında varsayılan ses yerine seçtiği sesi çal.",
    "voiceAudioSettings.yourJoinSound": "Katılım sesin",
    "voiceAudioSettings.yourJoinSoundHint":
        "Bir aramaya katıldığında başkalarının duyduğu ses.",
    "voiceAudioSettings.yourJoinSoundEmpty":
        "Bir tane seçmek için ses panona ses ekle.",
    "voiceAudioSettings.soundVolume": "Ses düzeyi",
    "voiceAudioSettings.ringing": "Çalma",
    "voiceAudioSettings.ringForIncomingDmCalls": "Gelen DM aramalarında çal",
    "voiceAudioSettings.directMessagesRingRoomsNeverDo":
        "Doğrudan mesajlar çalar. Odalar asla çalmaz - onlara odanın kendisinden katılırsın.",
    "voiceAudioSettings.ringtoneVolume": "Zil sesi düzeyi",
    "voiceAudioSettings.ringtone": "Zil sesi",
    "voiceAudioSettings.ringtoneDefault": "Varsayılan",
    "voiceAudioSettings.ringtonePluginOption": "{name} ({plugin})",
    "voiceAudioSettings.ringtoneUnavailable":
        "Eklenti zil sesi (eklenti yüklü değil)",
    "voiceAudioSettings.fullScreenCalls": "Aramaları kilit ekranında göster",
    "voiceAudioSettings.fullScreenCallsHint":
        "Gelen bir DM aramasının ekranı uyandırmasına ve telefon araması gibi tam ekran çalmasına izin verir. Android bunu ayrıca ister.",
    "voiceAudioSettings.fullScreenCallsAllow": "İzin ver",
    "voiceAudioSettings.microphoneUnavailableCheckBrowserPermissions":
        "Mikrofon kullanılamıyor - tarayıcı izinlerini kontrol et",
    "voiceAudioSettings.cameraUnavailableCheckBrowserPermissions":
        "Kamera kullanılamıyor - tarayıcı izinlerini kontrol et",
    // src/lib/components/layout/VoiceCallPanel.svelte
    "voiceCallPanel.enableAudio": "Sesi etkinleştir",
    "voiceCallPanel.openCallView": "Arama görünümünü aç",
    "voiceCallPanel.connectionStats": "Bağlantı istatistikleri",
    "voiceCallPanel.openCall": "Aramayı aç",
    "voiceCallPanel.openCallWithVideo":
        "Aramayı aç ({n, plural, one {# video} other {# video}})",
    "voiceCallPanel.sharingYourScreen": "Ekranını paylaşıyorsun",
    "voiceCallPanel.shareQuality": "Ekran paylaşımı kalitesi",
    "callStats.title": "Arama bağlantısı",
    "callStats.copyJson": "JSON olarak kopyala",
    "callStats.copied": "Arama istatistikleri kopyalandı",
    "callStats.copyFailed": "Kopyalanamadı",
    "callStats.loading": "Ölçülüyor...",
    "callStats.notInCall": "Aramada değil",
    "callStats.tcpWarning":
        "Medya TCP üzerinden gidiyor. Kaybolan bir paket, yeniden gönderilene kadar arkasındaki her şeyi tutar, bu da sesin geride kalması veya eşitlikten kayması olarak görünür. Buna genellikle UDP'yi engelleyen bir güvenlik duvarı veya ağ neden olur.",
    "callStats.serverSwitchedTcp":
        "Arama sunucusu seni TCP'ye geçirdi: bu cihaza artık UDP sunmuyor. Bunu, sinyalleşme çalışmaya devam ederken bir UDP bağlantısı başarısız olduktan veya düştükten sonra yapar ve bu arama için hatırlar, bu yüzden bu cihazdan yeniden katılmak bir süre TCP'de kalır. Ağın UDP'yi rahatlıkla taşıyor olabilir; bu, güvenlik duvarının onu engellemesiyle aynı şey değil.",
    "callStats.serverCandidates": "Sunucu adayları",
    "callStats.serverCandidatesNoUdp":
        "Yalnızca TCP (sunucu tarafından değiştirildi)",
    "callStats.publishing": "yayımlıyor",
    "callStats.listening": "dinliyor",
    "callStats.signalRtt": "Sinyalleşme ping'i",
    "callStats.yourQuality": "Bağlantın",
    "callStats.sending": "Gönderiliyor…",
    "callStats.receiving": "Alınıyor",
    "callStats.participant": "Katılımcı",
    "callStats.theirQuality": "Onların bağlantısı",
    "callStats.loss": "Kayıp",
    "callStats.jitter": "Titreme",
    "callStats.buffer": "Tampon",
    "callStats.legend":
        "Onların bağlantısı, sunucunun o kişinin bağlantısına verdiği nottur, bu yüzden orada kötü bir not senin değil onların ağına işaret eder. Kayıp ve titreme, son saniyede sesleri sana ulaşırken ölçülür.",
    "callStats.noTransport": "Bağlı değil",
    "callStats.video": "Video",
    "callStats.videoChecking": "Kontrol ediliyor…",
    "callStats.videoSending": "Gönderiliyor…",
    "callStats.videoNotSending": "Henüz gönderilmiyor",
    "callStats.videoCaptureEnded": "Yakalama durdu: tekrar başlat",
    "callStats.videoCaptureStalled":
        "Yeni kare yok: paylaşılan pencere küçültülmüş veya örtülmüş olabilir ya da kamera meşgul",
    "callStats.videoPlaying": "Oynatılıyor",
    "callStats.videoNotSubscribed": "Henüz alınmadı",
    "callStats.videoHiddenByYou": "Senin tarafından gizlendi",
    "callStats.videoTurnedOff": "Onlar tarafından kapatıldı",
    "callStats.videoPausedByServer":
        "Arama sunucusu tarafından duraklatıldı: bağlantın şu anda kaldıramıyor",
    "callStats.videoNoPackets":
        "Hiçbir şey gelmiyor: onların gönderen tarafını veya bağlantını kontrol et",
    "callStats.videoCantDecrypt":
        "Geliyor ama şifresi çözülemiyor: biriniz eski bir Quark kullanıyor olabilir veya anahtar henüz ulaşmadı",
    "callStats.videoCantDecode":
        "Geliyor ama bu cihaz çözemiyor: ekran paylaşımı kalitesi menüsünde başka bir video codec'i dene",
    "callStats.videoNotShown":
        "Alındı, ekranda değil: izlemek için arama görünümünü aç",
    "callStats.videoNotPainting":
        "Çözüldü ama çizilmiyor: arama görünümünü kapatıp yeniden açmayı dene",
    "callStats.capture": "Yakalama",
    "callStats.framesArrivedDecoded": "Gelen / çözülen kareler",
    "callStats.framesEncoded": "Kodlanan kareler",
    "callStats.onScreen": "Ekranda",
    "callStats.onScreenNo": "Hayır",
    "callStats.onScreenNoPicture": "Henüz görüntü yok",
    "callStats.decryptErrors": "Şifre çözme hataları",
    "callStats.trackState": "İz",
    "callStats.trackNoFrames": "Şu anda kare yok",
    "callStats.proxyRoute": "Vekil sunucu",
    "callStats.routeSignalling": "Arama sunucusu bağlantısı",
    "callStats.routeSending": "Gönderdiğin medya",
    "callStats.routeReceiving": "Aldığın medya",
    "callStats.routeDirect": "Doğrudan",
    "callStats.routeProxy": "{proxy} üzerinden",
    "callStats.path": "Yol",
    "callStats.iceRtt": "ICE ping'i",
    "callStats.mediaRtt": "Medya ping'i",
    "callStats.upload": "Yükle",
    "callStats.download": "İndir",
    "callStats.availableUpload": "Kullanılabilir yükleme",
    "callStats.outgoingLoss": "Giden kayıp",
    "callStats.remoteAddress": "Sunucu adresi",
    "callStats.candidates": "Adaylar",
    "callStats.pathUdp": "UDP (doğrudan)",
    "callStats.pathTcp": "TCP",
    "callStats.pathRelayUdp": "TURN rölesi (UDP)",
    "callStats.pathRelayTcp": "TURN rölesi (TCP)",
    "callStats.pathRelayTls": "TURN rölesi (TLS)",
    "callStats.pathUnknown": "Bilinmeyen",
    "callStats.qualityExcellent": "Mükemmel",
    "callStats.qualityGood": "İyi",
    "callStats.qualityPoor": "Zayıf",
    "callStats.qualityLost": "Kayıp",
    "callStats.qualityUnknown": "Bilinmeyen",
    "callStats.streams": "Medya akışları",
    "callStats.you": "Sen",
    "callStats.sourceMicrophone": "Mikrofon",
    "callStats.sourceCamera": "Kamera",
    "callStats.sourceScreenShare": "Ekran paylaşımı",
    "callStats.sourceScreenShareAudio": "Ekran paylaşımı sesi",
    "callStats.sourceUnknown": "Diğer iz",
    "callStats.sent": "Gönderildi",
    "callStats.received": "alındı",
    "callStats.layer": "katman {rid}",
    "callStats.codec": "Codec",
    "callStats.codecOptions": "Codec seçenekleri",
    "callStats.bitrate": "Bit hızı",
    "callStats.bitrateTarget": "En yüksek {target} değerinin {rate} kadarı",
    "callStats.packetDuration": "Paket başına ses",
    "callStats.resolution": "Çözünürlük",
    "callStats.encoder": "Kodlayıcı",
    "callStats.decoder": "Çözücü",
    "callStats.hardware": "donanım",
    "callStats.software": "yazılım",
    "callStats.limitedBy": "Şunun tarafından tutuluyor",
    "callStats.limitCpu": "CPU",
    "callStats.limitBandwidth": "bant genişliği",
    "callStats.limitNone": "hiçbir şey",
    "callStats.shareHeldByViewers":
        "Bir izleyici yetişemiyor: paylaşımın {rate} Mbps değerinde tutuluyor",
    "callStats.limitOther": "Diğer",
    "callStats.frameTime": "Kare başına süre",
    "callStats.resent": "Yeniden gönderilen",
    "callStats.droppedFrames": "Düşürülen kareler",
    "callStats.nackPli": "NACK / PLI",
    "callStats.softwareEncodeHint":
        "Videon yazılımla kodlanıyor, bu da CPU'ya mal olur ve yük altında kare düşürebilir. Ayarlar > Hata Ayıklama, donanım video kodlamanın kullanılabilir olup olmadığını gösterir (Özellik durumu altında video_encode).",
    "callStats.cpuLimitHint":
        "CPU yetişemediği için video kodlayıcı kaliteyi düşürüyor.",
    "voiceCallPanel.unmute": "Sesi aç",
    "voiceCallPanel.undeafen": "Sesini aç",
    "voiceCallPanel.deafen": "Sesini kapat",
    "voiceCallPanel.disconnect": "Bağlantıyı kes",
    "voiceCallPanel.moreControls": "Daha fazla arama denetimi",
    // src/lib/components/messages/VoiceMessagePlayer.svelte
    "voiceMessagePlayer.seek": "Ara",
    "voiceMessagePlayer.voiceMessage": "Sesli Mesaj",
    // src/lib/components/messages/VoiceRecorder.svelte
    "voiceRecorder.cancelRecording": "Kaydı iptal et",
    "voiceRecorder.stop": "Dur",
    "voiceRecorder.discard": "At",
    "voiceRecorder.discardRecording": "Kaydı at",
    "voiceRecorder.voiceMessage": "Sesli Mesaj",
    "voiceRecorder.sending": "Gönderiliyor…",
    "voiceRecorder.send": "Gönder",
    "voiceRecorder.microphoneAccessWasDenied": "Mikrofon erişimi reddedildi.",
    "voiceRecorder.recordingFailed": "Kayıt başarısız.",
    "voiceRecorder.nothingWasRecorded": "Hiçbir şey kaydedilmedi.",
    "voiceRecorder.failedToSendVoiceMessage": "Sesli mesaj gönderilemedi",
    // src/lib/components/settings/WhatsNew.svelte
    "whatsNew.whatSNew": "Yenilikler",
    "whatsNew.loadingReleaseNotes": "Sürüm notları yükleniyor…",
    "whatsNew.releaseNotesUnavailable": "Sürüm notları kullanılamıyor.",
    "whatsNew.viewOnGithub": "GitHub'da görüntüle",
    // src/lib/components/layout/WhatsNewModal.svelte
    "whatsNewModal.whatSNew": "Yenilikler",
    "whatsNewModal.whatSNewSince": "v{from} sürümünden beri yenilikler",
    "whatsNewModal.whatSNewInV": "v{APP_VERSION} sürümündeki yenilikler",
    "whatsNewModal.releaseNotesUnavailable": "Sürüm notları kullanılamıyor.",
    "whatsNewModal.viewOnGithub": "GitHub'da görüntüle",
    "whatsNewModal.gotIt": "Anladım",
    // src/lib/components/layout/VerificationRequestCard.svelte
    "verificationRequestCard.verifyYourOtherSession": "Diğer oturumunu doğrula",
    "verificationRequestCard.verificationRequest": "Doğrulama Talebi",
    "verificationRequestCard.anotherOfYourSessions": "Oturumlarından biri",
    // src/lib/components/messages/CallEventCard.svelte
    "callEventCard.missedCall": "Cevapsız çağrı",
    "callEventCard.ongoingCall": "Devam eden çağrı",
    "callEventCard.callEnded": "Çağrı sonlandı",
    // src/lib/components/messages/ComposerActionsMenu.svelte
    "composerActionsMenu.uploadAFile": "Dosya yükle",
    "composerActionsMenu.camera": "Kamera",
    "composerActionsMenu.photosAndVideos": "Fotoğraflar ve videolar",
    "composerActionsMenu.files": "Dosyalar",
    "composerActionsMenu.sendFileDirectly": "Doğrudan dosya gönder",
    "composerActionsMenu.createPoll": "Anket oluştur",
    "composerActionsMenu.recordVoiceMessage": "Sesli mesaj kaydet",
    "composerActionsMenu.shareLocation": "Konum paylaş",
    "composerActionsMenu.createThread": "Konu oluştur",
    "composerActionsMenu.insertTimestamp": "Zaman damgası ekle",
    "timestampPicker.title": "Bir zaman damgası ekle",
    "timestampPicker.dateAndTime": "Tarih ve saat",
    "timestampPicker.format": "Biçim",
    "timestampPicker.insert": "Ekle",
    "timestampPicker.cancel": "İptal",
    "timestampPicker.styleShortTime": "Kısa saat",
    "timestampPicker.styleLongTime": "Uzun saat",
    "timestampPicker.styleShortDate": "Kısa tarih",
    "timestampPicker.styleLongDate": "Uzun tarih",
    "timestampPicker.styleShortDateTime": "Kısa tarih ve saat",
    "timestampPicker.styleLongDateTime": "Uzun tarih ve saat",
    "timestampPicker.styleRelative": "Göreli",
    "composerActionsMenu.inviteToGame": "Oyuna davet et",
    "gameInvite.title": "Oyuna davet et",
    "gameInvite.game": "Oyun",
    "gameInvite.note": "Not (isteğe bağlı)",
    "gameInvite.notePlaceholder": "Bir şey söyle…",
    "gameInvite.send": "Davet gönder",
    "gameInvite.noGames":
        "Şu anda davet edilebilecek çalışan bir Steam oyunu yok.",
    "gameInvite.failedToSend": "Davet gönderilemedi.",
    "gameInvite.cardTitle": "Oyun daveti",
    "gameInvite.sourceSteam": "Steam",
    "gameInvite.partySize": "Partide {max} kişiden {current} tanesi",
    "gameInvite.confirmSteam":
        "{game} oyununu şu bağımsız değişkenlerle başlat: {connect}",
    "gameInvite.confirmLobby": "{game} lobisine katıl",
    "gameInvite.joinGame": "Oyuna katıl",
    "gameInvite.joinSent": "Katılma oyuna gönderildi.",
    "gameInvite.openInDesktop":
        "Katılmak için Quark masaüstü uygulamasında aç.",
    "gameInvite.joinUnsupported":
        "Bu oyuna katılmak bu bilgisayarda desteklenmiyor.",
    "gameInvite.joinInvalid": "Bu davet geçerli değil.",
    "gameInvite.joinFailed": "Oyuna katılınamadı.",
    // src/lib/components/messages/Reactions.svelte
    "reactions.couldNotAddReaction": "Tepki eklenemedi",
    // src/lib/components/ui/QrScanner.svelte
    "qrScanner.startingTheCamera": "Kamera başlatılıyor…",
    "qrScanner.cameraAccessWasDenied": "Kamera erişimi reddedildi.",
    "qrScanner.noCameraWasFoundOnThis": "Bu cihazda kamera bulunamadı.",
    "qrScanner.theCameraIsAlreadyInUse":
        "Kamera başka bir uygulama tarafından kullanılıyor.",
    "qrScanner.couldNotOpenTheCameraA":
        "Kamera açılamadı. Güvenli (https) bir bağlantı gerekli.",
    "qrScanner.codeFoundCheckingIt": "Kod bulundu - denetleniyor…",
    "qrScanner.couldNotStartVerificationWithThat":
        "Bu kodla doğrulama başlatılamadı.",
    "qrScanner.thatIsnTAVerificationCode": "Bu bir doğrulama kodu değil.",
    "qrScanner.thisDeviceHasNoCameraAvailable":
        "Bu cihazda kullanılabilir kamera yok.",
    "qrScanner.couldNotStartTheCameraPreview":
        "Kamera önizlemesi başlatılamadı.",
    "qrScanner.pointTheCameraAtTheirCode": "Kamerayı onların koduna doğrult.",
    // src/lib/desktopContextMenu.ts
    "desktopContextMenu.failedToSaveImage": "Resim kaydedilemedi",
    // src/lib/matrix/client.ts
    "client.serverAutoDiscoveryFailedUsingThe":
        "Sunucu otomatik keşfi başarısız - adres yazıldığı gibi kullanılıyor",
    "client.discoveredHomeserverFailedValidation":
        "Keşfedilen ana sunucu doğrulamadan geçemedi",
    "client.discoveredHomeserverWrongOrigin":
        "Keşfedilen ana sunucu farklı bir sunucu işaret ediyor - adres yazıldığı gibi kullanılıyor",
    "client.signOutRevocationFailed":
        "Sunucu tarafında oturum sonlandırma başarısız - belirteçleriniz hala geçerli olabilir",
    "client.signOutLogoutFailed":
        "Sunucu tarafında oturum sonlandırma başarısız - belirteçleriniz hala geçerli olabilir",
    "client.signOutNetworkFailed":
        "Sunucu tarafında oturum sonlandırma onaylanamadı - belirteçleriniz hala geçerli olabilir",
    "client.thisHomeserverDoesnTSupportSliding":
        "Bu ana sunucu kayan eşitlemeyi desteklemiyor, bu yüzden bunun yerine klasik eşitleme kullanılıyor.",
    "client.notLoggedIn": "Oturum açık değil",
    "client.creatorsNeedRoomV12":
        "Ek oluşturanlar oda sürümü 12 veya daha yenisini gerektirir ve bu sunucu onu sunmuyor.",
    "client.oauthProviderChanged":
        "Sunucunun oturum açma sağlayıcısı değişti. Lütfen tekrar dene.",
    "client.thisEventTypeCannotBeForwarded": "Bu olay türü iletilemez",
    "client.notConnected": "Bağlı değil",
    "client.thisServerDoesNotAllowSigning":
        "Bu sunucu oturumlardan şifreyle çıkış yapmaya izin vermiyor - bunun yerine hesap sayfasını kullan.",
    "client.incorrectPassword": "Yanlış Şifre",
    "client.thisServerDoesNotAllowConfirming":
        "Bu sunucu bu işlemi şifreyle onaylamaya izin vermiyor - bunun yerine hesap sayfasını kullan.",
    "client.directMessages": "Doğrudan Mesajlar",
    "client.messagesInDirectMessageRooms":
        "Doğrudan mesaj odalarındaki mesajlar",
    "client.rooms": "Odalar",
    "client.messagesInAllOtherRooms": "Diğer tüm odalardaki mesajlar",
    "client.fullMatrixIdMentions": "Tam Matrix kimliği bahsetmeleri",
    "client.messagesUsingYourFullUserHomeserver":
        "Tam @kullanici:anasunucu kimliğini kullanan mesajlar",
    "client.displayNameMentions": "Görünen ad bahsetmeleri",
    "client.messagesContainingYourDisplayName": "Görünen adını içeren mesajlar",
    "client.usernameMentions": "Kullanıcı adı bahsetmeleri",
    "client.messagesContainingYourUsernameWithoutServer":
        "Kullanıcı adını (sunucu olmadan) içeren mesajlar",
    "client.roomMentions": "@room odasındaki mesajlar",
    "client.messagesUsingRoomToNotifyEveryone":
        "Herkesi bildirmek için @room kullanan mesajlar",
    "client.invitations": "Davetler",
    "client.whenYouAreInvitedToA": "Bir odaya davet edildiğinde",
    "client.polls": "Anketler",
    "client.pollsStartedOrEndedInRooms":
        "Odalarda ve doğrudan mesajlarda başlatılan veya biten anketler",
    "client.thisRoom": "bu oda",
    "client.keywordCannotStartWith": "Anahtar sözcük '.' ile başlayamaz",
    "client.emotes": "{value} İfadeler",
    "client.room": "Oda",
    "client.emojis": "Emojiler",
    "client.enterAShortcode": "Bir kısa kod gir.",
    "client.useOnlyLettersNumbersDotsUnderscores":
        "Yalnızca harf, rakam, nokta, alt çizgi, artı ve tire kullan.",
    "client.chooseAtLeastOneUsage": "En az bir kullanım seç.",
    "client.imageNotFound": "Resim bulunamadı.",
    "client.noPermissionToEditPack": "Bu paketi düzenleme iznin yok.",
    "client.invalidPowerLevels": "Geçersiz güç seviyeleri: {shapeError}",
    "client.roomCreatorsPowerLevelCannotBe":
        "Oda oluşturucularının güç seviyesi v12 odalarda ayarlanamaz",
    "client.restrictedJoinRequiresAtLeastOne":
        "Kısıtlı katılma en az bir üst alan gerektirir",
    "client.orderMustBeAtMost50":
        "Sıra en fazla 50 yazdırılabilir ASCII karakter olmalı (boşluktan ~ işaretine)",
    "client.cannotSetSuggestedOnASpace":
        "via olmayan bir alan alt öğesinde önerilen ayarlanamaz",
    "client.pollHasNoEventId": "Anketin olay kimliği yok",
    "client.unsupportedPoll": "Desteklenmeyen anket",
    "client.youCanTCloseThisPoll": "Bu anketi kapatamazsın",
    "client.microphoneDisconnectedSwitchedToTheDefault":
        "Mikrofon bağlantısı kesildi - varsayılan cihaza geçildi",
    "client.cameraDisconnected": "Kamera bağlantısı kesildi",
    "client.cameraIsDisabledInSettings":
        "Kameran Ses ve Video ayarlarında devre dışı",
    "client.unknownRoom": "Bilinmeyen oda",
    "client.theServerRejectedItYouMay":
        "sunucu reddetti - bu odada aramalara katılma iznin olmayabilir",
    "client.callMembershipFailed": "Arama üyeliği başarısız: {detail}",
    "client.voiceServerRejectedTheJoin":
        "Ses sunucusu katılmayı reddetti ({status})",
    "client.voiceCallDisconnected": "Sesli arama bağlantısı kesildi",
    "client.couldNotReachCallServer":
        "{server} sunucusuna bağlanılamadı, bu yüzden bu aramadaki bazı kişileri duyamayabilirsin.",
    "client.yourMicrophoneAppearsSilentCheckYour":
        "Mikrofonun sessiz görünüyor - giriş cihazını kontrol et",
    "client.micLostAfterBackground":
        "Mikrofonun başka bir uygulama tarafından alındı. Geri almak için sustur düğmesine iki kez dokun.",
    "client.audioDeviceError": "Ses cihazı hatası: {message}",
    "client.couldnTSwitchToThatKept":
        "Bu {what} cihazına geçilemedi - öncekini korudun",
    "client.couldnTSwitchToThatUsing":
        "Bu {what} cihazına geçilemedi - varsayılan cihaz kullanılıyor",
    "client.couldnTSwitchToThatPick":
        "Bu {what} cihazına geçilemedi - başka bir cihaz seç",
    "client.encryptedCallsUnsupported":
        "Bu arama uçtan uca şifreli ve bu tarayıcı arama medyasını şifreleyemiyor. Yeni bir Chrome, Firefox veya Safari ya da masaüstü uygulamasını dene.",
    "client.codecCouldNotBeDecoded":
        "Bu cihaz {codec} videosunu çözemiyor. Bunun yerine H.264 isteniyor.",
    "client.couldNotSwitchVideoCodec": "Video codec'i değiştirilemedi",
    "client.androidShareNeedsWebView":
        "Bu odada ekran paylaşımı daha yeni bir Android System WebView gerektirir.",
    "client.screenShareStopped": "Ekran paylaşımı durdu.",
    "client.couldNotStartScreenShare": "Ekran paylaşımı başlatılamadı",
    "client.couldNotShareScreenAudio": "Ekran paylaşımı sesi olmadan başladı",
    "client.couldnTChangeScreenShareQuality":
        "Ekran paylaşımı kalitesi değiştirilemedi",
    "client.couldNotStartTheCameraCheck":
        "Kamera başlatılamadı - izinleri kontrol et",
    "client.couldnTApplyAudioProcessingChange":
        "Ses işleme değişikliği uygulanamadı ({error})",
    "client.deviceNounMicrophone": "Mikrofon",
    "client.deviceNounCamera": "Kamera",
    // src/lib/matrix/crypto.ts
    "crypto.couldNotStartTheEmojiCheck": "Emoji denetimi başlatılamadı",
    "crypto.couldNotCancelTheVerification": "Doğrulama iptal edilemedi",
    "crypto.noCodeAvailableTheOtherSide":
        "Kod yok - diğer taraf bir tane tarayamıyor.",
    "crypto.couldNotGenerateAQrCode": "QR kodu oluşturulamadı",
    "crypto.thatCodeDoesnTMatchThis": "Bu kod bu doğrulamayla eşleşmiyor",
    "crypto.couldNotConfirmTheQrMatch": "QR eşleşmesi doğrulanamadı",
    "crypto.couldNotCancelTheQrMatch": "QR eşleşmesi iptal edilemedi",
    "crypto.encryptionIsNotReadyOnThis": "Bu oturumda şifreleme hazır değil",
    "crypto.roomIsNotEncrypted": "Bu oda şifreli değil.",
    "crypto.roomKeyDiscarded":
        "Buradaki sonraki mesajın yeni bir oda anahtarı kullanacak ve odadaki her oturumla yeniden paylaşılacak.",
    "crypto.encryptionKeysUnchecked":
        "Bu oturumun şifreleme anahtarları sunucuyla denetlenemedi. Bağlantını kontrol et ve yeniden yükle.",
    "crypto.encryptionDataLost":
        "Bu oturumun şifreleme verileri kayboldu (tarayıcı verileri temizlendi veya yeniden yükleme), bu yüzden başkalarının artık sahip olmadığı anahtarlara şifrelemesini önlemek için oturum kapatıldı. Tekrar oturum aç.",
    "crypto.restoredFromVault":
        "Şifreleme verilerin depolamadan kayboldu ve bu cihazın yedeğinden geri yüklendi.",
    "crypto.accountApprovalCancelled": "Hesap sayfandaki onay iptal edildi.",
    "crypto.accountPasswordRequired":
        "Bu sunucu bunu onaylamak için hesap şifreni istiyor.",
    "crypto.thisServerCanTConfirmEncryption":
        "Bu sunucu şifreleme kurulumunu şifreyle onaylayamıyor - bunun yerine hesap sayfasını kullan.",
    "crypto.incorrectPassword": "Yanlış Şifre",
    "crypto.failedToGenerateARecoveryKey": "Kurtarma anahtarı oluşturulamadı",
    "crypto.yourOldRecoveryWasResetBut":
        "Eski kurtarman sıfırlandı, ama yeniyi ayarlamak başarısız oldu.",
    "crypto.thatKeyDoesnTMatchThis":
        "Bu anahtar hesabının sunucudaki yedeğiyle eşleşmiyor.",
    "crypto.thatDoesnTLookLikeA":
        "Bu geçerli bir kurtarma anahtarı gibi görünmüyor. Yazım hatalarını kontrol et ve tekrar dene.",
    "crypto.thisAccountHasNoRecoverySet":
        "Bu hesapta henüz kurtarma ayarlanmadı. Önce anahtarların olan bir oturumda kurtarmayı ayarla.",
    "crypto.thatRecoveryKeyDoesnTMatch":
        "Bu kurtarma anahtarı bu hesapla eşleşmiyor. Yazım hatalarını kontrol et ve tekrar dene.",
    "crypto.thisAccountSRecoveryWasnT":
        "Bu hesabın kurtarması bir parolayla ayarlanmadı. Bunun yerine kurtarma anahtarını kullan.",
    "crypto.couldnTUseYourPassphraseOn":
        "Parolan bu cihazda kullanılamadı. Bunun yerine kurtarma anahtarını dene.",
    "crypto.thatPassphraseDoesnTMatchThis":
        "Bu parola bu hesapla eşleşmiyor. Yazım hatalarını kontrol et ve tekrar dene.",
    "crypto.unlockBeforeChangingRecovery":
        "Değiştirmeden önce bu oturumda kurtarmanın kilidini aç.",
    // src/lib/matrix/media.ts
    "media.notLoggedIn": "Oturum açık değil",
    "media.failedToFetchAttachment": "Ek alınamadı: {status}",
    "media.encryptedAttachmentHasAnInvalidUrl": "Şifreli ekin URL'si geçersiz",
    "media.failedToFetchEncryptedAttachment": "Şifreli ek alınamadı: {status}",
    // src/lib/matrix/pluginHost.ts
    "pluginHost.mediaWasUploadedByADifferent":
        "Medya farklı bir hesap tarafından yüklendi",
    "pluginHost.notLoggedIn": "Oturum açık değil",
    "pluginHost.notConnected": "Bağlı değil",
    // src/lib/matrix/runtime.ts
    "runtime.notLoggedIn": "Oturum açık değil",
    // src/lib/plugins/builtins/double-tap-reply/index.ts
    "doubleTapReply.doubleTapSwipeActions":
        "Çift dokunma ve kaydırma işlemleri",
    "doubleTapReply.doubleTapAMessageToReply":
        "Bir mesaja yanıt vermek, tepki vermek veya düzenlemek için çift dokun ya da yanıt / düzenle için sola kaydır.",
    "doubleTapReply.doubleTapYourMessages": "Kendi mesajlarına çift dokun",
    "doubleTapReply.nothing": "Hiçbir şey",
    "doubleTapReply.reaction": "Tepki",
    "doubleTapReply.reply": "Yanıtla",
    "doubleTapReply.edit": "Düzenle",
    "doubleTapReply.doubleTapOtherMessages":
        "Başkalarının mesajlarına çift dokun",
    "doubleTapReply.reactionEmoji": "Tepki emojisi",
    "doubleTapReply.sentWhenADoubleTapAction":
        "Çift dokunma işlemi Tepki olarak ayarlandığında gönderilir.",
    "doubleTapReply.swipeToReplyEdit": "Yanıt / düzenle için kaydır",
    "doubleTapReply.swipeAMessageLeftToReply":
        "Yanıtlamak için bir mesajı sola kaydır; düzenlemek için kendininkini daha fazla kaydır.",
    "doubleTapReply.swipeDistanceToEdit": "Düzenlemek için kaydırma mesafesi",
    "doubleTapReply.swipeEditDistanceDesc":
        "Kendi mesajını düzenlemek için sola ne kadar kaydıracağın, ekran genişliğinin oranı olarak. Daha kısa kaydırmalar yanıtlar.",
    "doubleTapReply.failedToReact": "Tepki verilemedi",
    // src/lib/plugins/builtins/slash-fun/index.ts
    "slashFun.sendAnActionMessage": "Bir işlem mesajı gönder",
    "slashFun.appendToYourMessage": "Mesajına ¯\\_(ツ)_/¯ ekle",
    "slashFun.appendToYourMessage2": "Mesajına (╯°□°)╯︵ ┻━┻ ekle",
    "slashFun.appendToYourMessage3": "Mesajına ┬─┬ ノ( ゜-゜ノ) ekle",
    "slashFun.appendToYourMessage4": "Mesajına ( ͡° ͜ʖ ͡°) ekle",
    "slashFun.sendYourMessageAsASpoiler": "Mesajını spoiler olarak gönder",
    "slashFun.sendYourMessageWithoutMarkdownFormatting":
        "Mesajını markdown biçimlendirmesi olmadan gönder",
    "slashFun.funSlashCommands": "Eğlenceli eğik çizgi komutları",
    "slashFun.noveltySlashCommandsMeShrugTableflip":
        "Yenilikçi eğik çizgi komutları: /me, /shrug, /tableflip, /unflip, /lenny, /spoiler, /plain.",
    // src/lib/plugins/builtins/text-replacer/index.ts
    "textReplacer.textReplacer": "Metin değiştirici",
    "textReplacer.applyYourOwnStringOrRegex":
        "Giden mesaj metnine kendi dize veya regex değiştirmelerini uygula.",
    "textReplacer.replacementRules": "Değiştirme kuralları",
    "textReplacer.appliedToYourOutgoingMessageText":
        "Giden mesaj metnine sırayla uygulanır. Alıcılar standart metin görür.",
    "textReplacer.find": "Bul",
    "textReplacer.textOrPattern": "metin veya desen",
    "textReplacer.replaceWith": "Şununla değiştir",
    "textReplacer.regex": "Regex",
    "textReplacer.ignoreCase": "Büyük/küçük harfi yoksay",
    "previewRewriter.name": "Bağlantı önizleme yeniden yazıcısı",
    "previewRewriter.description":
        "Bağlantı önizlemelerini farklı bir adresten al, ör. ana sunucunun ulaşamadığı bir sitenin aynası.",
    "previewRewriter.rules": "Yeniden yazma kuralları",
    "previewRewriter.rulesDescription":
        "Önizlemenin alındığı adrese sırayla uygulanır. Bağlantının kendisi değişmez.",
    // src/lib/plugins/builtins/message-link-pill/index.ts
    "messageLinkPill.name": "Mesaj bağlantısı hapları",
    "messageLinkPill.description":
        "Yapıştırılan mesaj bağlantılarını, işaret ettikleri oda veya DM'nin adını taşıyan kompakt bir hap olarak gösterir ve birinin üzerine gelince eşleşen önizlemeyi vurgular.",
    "messageLinkPill.viewMessage": "Mesajı görüntüle",
    "messageLinkPill.viewMessageIn":
        "Alıntılanan mesajı {room} odasında görüntüle",
    "messageLinkPill.viewQuotedMessage": "Alıntılanan mesajı görüntüle",
    // src/lib/plugins/builtins/emoji-stealer/index.ts
    "emojiStealer.name": "Emoji Kopyalayıcı",
    "emojiStealer.description":
        "Özel bir emojiye, tepkiye veya çıkartmaya sağ tıklayın ya da basılı tutun ve kişisel paketinize veya düzenleme yetkiniz olan bir oda paketine kopyalayın.",
    "emojiStealer.rightClickToSteal": "Sağ tıklayarak kopyala",
    "emojiStealer.rightClickToStealDesc":
        "Özel bir emojiye veya çıkartmaya sağ tıkladığınızda tarayıcı menüsü yerine emoji kopyalama penceresi açılır.",
    "emojiStealer.longPressToSteal": "Basılı tutarak kopyala",
    "emojiStealer.longPressToStealDesc":
        "Dokunmatik ekranlarda özel bir emojiye veya çıkartmaya basılı tuttuğunuzda emoji kopyalama penceresi açılır.",
    "emojiStealer.includeReactions": "Tepkileri dahil et",
    "emojiStealer.includeReactionsDesc":
        "Mesajlara bırakılan özel emoji tepkilerini de kopyalamanızı sağlar.",
    "emojiStealer.stealEmojiMessageAction": '"Emojiyi Kopyala" mesaj eylemi',
    "emojiStealer.stealEmojiMessageActionDesc":
        "Özel emoji veya çıkartma içeren mesajların menüsüne Emoji/Çıkartma Kopyala seçeneği ekler.",
    "emojiStealer.myEmojis": "Emojilerim",
    "emojiStealer.personalPack": "Kişisel paket",
    "emojiStealer.space": "Alan",
    "emojiStealer.room": "Oda",
    "emojiStealer.newPack": "{kind} · yeni paket",
    "emojiStealer.defaultPackName": "{roomName} Emojileri",
    "emojiStealer.packIn": "{kind} · {packName}",
    "emojiStealer.shortcode": "Kısa kod",
    "emojiStealer.addTo": "Hedef paket",
    "emojiStealer.searchRooms": "Oda ve alanlarda ara",
    "emojiStealer.cancel": "İptal",
    "emojiStealer.steal": "Kopyala",
    "emojiStealer.replace": "Değiştir",
    "emojiStealer.noMatches": "Eşleşme bulunamadı",
    "emojiStealer.invalidShortcode":
        "Yalnızca harf, rakam, nokta, alt çizgi, artı ve tire kullanın.",
    "emojiStealer.alreadyInPack": ":{name}: zaten bu pakette mevcut.",
    "emojiStealer.alreadyExists":
        ":{name}: bu konumda zaten mevcut. Üzerine yazmak için Değiştir'e tıklayın veya farklı bir ad girin.",
    "emojiStealer.addedTo": ":{name}:, {destLabel} hedefine eklendi.",
    "emojiStealer.yourEmojis": "emojilerinize",
    "emojiStealer.previewUnavailable": "Önizleme kullanılamıyor",
    "emojiStealer.noPermission": "Bu paketi düzenleme izniniz yok.",
    "emojiStealer.couldntAdd": "Emoji eklenemedi: {error}.",
    "emojiStealer.stealEmojiSticker": "Emoji / Çıkartma Kopyala",
    "emojiStealer.noCustomFound":
        "Bu mesajda özel emoji veya çıkartma bulunamadı.",
    // src/lib/plugins/builtins/member-presence/index.ts
    "memberPresence.name": "Üye Etkinlik Durumu",
    "memberPresence.description":
        "Üye listesinde Discord tarzı etkinlik (Oynuyor/Dinliyor), özel durum ve son görülme bilgisi gösterir.",
    // src/lib/plugins/pluginBoot.ts
    "pluginBoot.noPluginSyncDataOnYour":
        "Hesabında henüz eklenti eşitleme verisi yok.",
    "pluginBoot.theSyncDataOnYourAccount": "Hesabındaki eşitleme verisi bozuk.",
    // src/lib/stores/gifSearch.svelte.ts
    "gifSearch.couldNotLoadGifsTryAgain": "GIF'ler yüklenemedi - tekrar dene.",
    "gifSearch.couldnTReachKlipyTryAgain":
        "KLIPY'ye ulaşılamadı - tekrar dene.",
    // src/lib/stores/liveLocation.svelte.ts
    "liveLocation.youCanTShareLiveLocation":
        "Bu odada canlı konum paylaşamazsın.",
    "liveLocation.couldnTStartLiveLocation": "Canlı konum başlatılamadı",
    "liveLocation.expired": "Süresi doldu",
    "liveLocation.lessThanAMinuteLeft": "bir dakikadan az kaldı",
    "liveLocation.minLeft": "{totalMin} dk kaldı",
    "liveLocation.hLeft": "{h} sa kaldı",
    "liveLocation.hMinLeft": "{h} sa {m} dk kaldı",
    "liveLocation.justNow": "az önce",
    "liveLocation.sAgo": "{floor} sn önce",
    "liveLocation.minAgo": "{floor} dk önce",
    "liveLocation.hAgo": "{floor} sa önce",
    "liveLocation.n15Minutes": "15 dakika",
    "liveLocation.n1Hour": "1 saat",
    "liveLocation.n8Hours": "8 saat",
    // src/lib/stores/outbox.svelte.ts
    "outbox.failedToSend": "Gönderilemedi",
    // src/lib/stores/settings.svelte.ts
    "settings.couldNotReadThatFile": "Bu dosya okunamadı.",
    "settings.thatFileIsnTAValid": "Bu dosya geçerli bir yazı tipi değil.",
    "settings.fontCouldnTBeSavedOn": "Yazı tipi bu cihaza kaydedilemedi.",
    "settings.themePresetRemovedRemotely":
        '"{name}" tema hazır ayarı başka bir cihazda silindi.',
    "settings.cannotSaveAPresetWithBuilt":
        "Yerleşik adla hazır ayar kaydedilemez: {name}",
    // src/lib/stores/shareInbox.svelte.ts
    "shareInbox.youReOfflineTheShareWas":
        "Çevrimdışısın: paylaşım oluşturucuya eklendi",
    "shareInbox.couldnTSendTheShare": "Paylaşım gönderilemedi",
    // src/lib/stores/verification.svelte.ts
    "verification.finishingAnotherVerificationFirstTryAgain":
        "Önce başka bir doğrulama bitiriliyor. Tekrar dene.",
    "verification.waitingForTheOtherSideTo":
        "Diğer tarafın kabul etmesi bekleniyor…",
    "verification.acceptedSettingUpTheCheck":
        "Kabul edildi - denetim ayarlanıyor…",
    "verification.verifying": "Doğrulanıyor…",
    "verification.sessionVerified": "Oturum doğrulandı",
    "verification.userVerified": "Kullanıcı doğrulandı",
    "verification.verificationCancelled": "Doğrulama iptal edildi",
    "verification.verified": "Doğrulanmış",
    "verification.unverified": "Doğrulanmamış",
    "verification.signedByYou": "Senin tarafından imzalandı",
    "verification.notSignedByOwner": "Sahibi tarafından imzalanmadı",
    "verification.verifyWithAnotherDevice": "Başka bir cihazla doğrula",
    "verification.useAnotherDevice": "Başka bir cihaz kullan",
    "verification.couldNotSendVerificationRequest":
        "Doğrulama isteği gönderilemedi",
    "verification.sessionNotKnownYet":
        "Bu oturum henüz onu bilmiyor. Birkaç saniye bekle ve tekrar dene ya da doğrulamayı yeni oturumdan başlat.",
    "verification.accountHasNoIdentity":
        "Hesabının çapraz imzalama anahtarları sunucuda yok, bu yüzden diğer oturumların bunu doğrulayamaz. Kurtarmayı ayarladığın oturumda Ayarlar > Güvenlik ve Şifreleme bölümünü aç: anahtarlarını yüklemeyi öneriyorsa bunu yap. Kurtarmayı hiç ayarlamadıysan herhangi bir oturumda ayarla.",
    "verification.sessionHasNoKeys":
        "O oturum şifreleme anahtarlarını yayımlamadı, bu yüzden doğrulanamaz veya şifreli mesaj alamaz. Çıkış yapıp yeniden oturum aç.",
    "verification.sessionKeysRejected":
        "O oturumun şifreleme anahtarları bu oturum tarafından reddedildi. Çıkış yapıp yeniden oturum aç.",
    "verification.identityChanged": "Kimlik değişti",
    "verification.couldnTAcceptThisRequestTry":
        "Bu istek kabul edilemedi. Tekrar dene.",
    // src/lib/stores/voiceCall.svelte.ts
    "voiceCall.couldnTLoadTheCallComponent":
        "Arama bileşeni yüklenemedi. Bağlantını kontrol et, sonra tekrar denemek için sayfayı yeniden yükle.",
    "voiceCall.rejoin": "Yeniden katıl",
    "voiceCall.rejoinVoicePrompt":
        "{room} odasında sesli aramadaydın. Yeniden katılsın mı?",
    "voiceCall.rejoinVideoPrompt":
        "{room} odasında görüntülü aramadaydın. Yeniden katılsın mı?",
    "voiceCall.couldNotJoinTheVoiceCall": "Sesli aramaya katılınamadı",
    "voiceCall.joinedWithoutAMicrophone":
        "Mikrofonun kullanılamıyor - yine de dinleyip ekranını paylaşabilirsin",
    "voiceCall.couldNotMuteYourMicrophone": "Mikrofonun susturulamadı",
    "voiceCall.couldNotUnmuteYourMicrophoneCheck":
        "Mikrofonunun sesi açılamadı - giriş cihazını kontrol et",
    "voiceCall.connecting": "Bağlanılıyor…",
    "voiceCall.startedSharing": "{name} ekranını paylaşıyor",
    "voiceCall.watch": "İzle",
    "voiceCall.voiceConnected": "Ses bağlı",
    "voiceCall.reconnecting": "Yeniden bağlanılıyor…",
    "voiceCall.gpuGivenUp":
        "Grafikler sürekli çöktü, bu yüzden Quark yeniden başlayana kadar GPU kapalı ve video yazılımla kodlanıyor.",
    "voiceCall.gpuRecovered":
        "Grafikler yeniden başladı, bu yüzden video kodlamayı GPU'da tutmak için arama yeniden bağlandı.",
    "voiceCall.gpuEncodeCrashed":
        "Videon kodlanırken grafik sürücüsü çöktü, bu yüzden Quark artık onu yazılımla kodluyor. Ekran paylaşımın durduysa tekrar başlat.",
    "voiceCall.restartQuark": "Quark'ı yeniden başlat",
    "voiceCall.youWereBannedFromThisRoom":
        "Bu odadan yasaklandın - arama bitti",
    "voiceCall.youLeftThisRoomCallEnded": "Bu odadan ayrıldın - arama bitti",
    "voiceCall.youWereRemovedFromThisRoom":
        "Bu odadan çıkarıldın - arama bitti",
    // src/lib/update.ts
    "update.noReleasesFoundYet": "Henüz sürüm bulunamadı.",
    "update.githubApiError": "GitHub API hatası ({status}).",
    "update.staleBuild":
        "Bu web sürümü ({current}) en son sürümden ({latest}) daha eski. Sunucu hala yetişiyor olabilir; birkaç dakika sonra tekrar dene.",
    "update.couldNotReadTheLatestVersion": "En son sürüm okunamadı.",
    // src/lib/utils/accountSecurity.ts
    "accountSecurity.enterYourCurrentPassword": "Geçerli şifreni gir.",
    "accountSecurity.enterANewPassword": "Yeni bir şifre gir.",
    "accountSecurity.newPasswordMustBeAtLeast":
        "Yeni şifre en az 8 karakter olmalı.",
    "accountSecurity.newPasswordMustBeDifferentFrom":
        "Yeni şifre geçerli şifrenden farklı olmalı.",
    "accountSecurity.passwordsDoNotMatch": "Şifreler eşleşmiyor.",
    // src/lib/utils/activeSession.ts
    "activeSession.offAlwaysNotify": "Kapalı - her zaman bildir",
    "activeSession.n15Seconds": "15 saniye",
    "activeSession.n30Seconds": "30 saniye",
    "activeSession.n1Minute": "1 dakika",
    "activeSession.n2Minutes": "2 dakika",
    "activeSession.n5Minutes": "5 dakika",
    "activeSession.n10Minutes": "10 dakika",
    "activeSession.n30Minutes": "30 dakika",
    "activeSession.enterANumberOfMinutes": "Bir dakika sayısı gir.",
    "activeSession.chooseAtLeast1MinuteUse":
        "En az 1 dakika seç - daha kısa süreler için yukarıdaki listeyi kullan.",
    "activeSession.chooseMinutes2HoursOrLess":
        "{MAX_CUSTOM_GRACE_MINUTES} dakika (2 saat) veya daha az seç.",
    // src/lib/utils/audioDevices.ts
    "audioDevices.microphone": "Mikrofon",
    "audioDevices.speaker": "Hoparlör",
    "audioDevices.camera": "Kamera",
    // src/lib/utils/audioPlayback.ts
    "audioPlayback.failedToLoadRetry": "Yüklenemedi · Yeniden dene",
    "audioPlayback.clickToPlay": "Oynatmak için tıkla",
    // src/lib/utils/clientGeneration.ts
    "clientGeneration.sessionChangedBeforeTheOperationFinished":
        "İşlem bitmeden oturum değişti",
    // src/lib/utils/customFont.ts
    "customFont.useAWoff2TtfOrOtf":
        "Bir .woff2, .ttf veya .otf yazı tipi dosyası kullan.",
    "customFont.thatFontFileIsEmpty": "Bu yazı tipi dosyası boş.",
    "customFont.fontFileIsTooLargeMax":
        "Yazı tipi dosyası çok büyük (en fazla 10 MB).",
    "customFont.customFont": "Özel yazı tipi",
    // src/lib/utils/deviceSessions.ts
    "deviceSessions.unknown": "Bilinmeyen",
    "deviceSessions.justNow": "Az önce",
    "deviceSessions.desktopApp": "Masaüstü oturumu",
    "deviceSessions.on": "{os} üzerinde {client}",
    "deviceSessions.minutesAgo":
        "{count, plural, one {# dakika önce} other {# dakika önce}}",
    "deviceSessions.hoursAgo":
        "{count, plural, one {# saat önce} other {# saat önce}}",
    "deviceSessions.daysAgo":
        "{count, plural, one {# gün önce} other {# gün önce}}",
    // src/lib/utils/displaySources.ts
    "displaySources.screen": "Ekran",
    "displaySources.untitledWindow": "Adsız pencere",
    // src/lib/utils/encryptionState.ts
    "encryptionState.unableToDecryptYouMayNot":
        "Şifresi çözülemedi - bu mesajın anahtarları sende olmayabilir.",
    "encryptionState.theSenderChoseNotToShare":
        "Gönderen bu mesajın anahtarlarını paylaşmamayı seçti.",
    "encryptionState.theSenderDidNotShareThe":
        "Gönderen anahtarları paylaşmadı çünkü bu cihaz doğrulanmamış. Bunun gibi mesajları okumak için bu cihazı doğrula.",
    "encryptionState.senderDeviceNotCrossSigned":
        "Gönderenin cihazı sahibi tarafından çapraz imzalanmamış, bu yüzden bu mesaj gizlendi. O oturumu doğrulamasını iste.",
    "encryptionState.senderDeviceUnknown":
        "Bu mesaj gönderenin bilinen hiçbir cihazına bağlanamıyor, bu yüzden gizlendi.",
    "encryptionState.senderIdentityChanged":
        "Gönderenin kimliği sen onu doğruladıktan sonra değişti, bu yüzden bu mesaj gizlendi. Okumak için tekrar doğrula.",
    "encryptionState.historicalNoBackup":
        "Bu mesaj bu cihaz oturum açmadan önce gönderildi ve geri yüklenecek bir anahtar yedeği yok.",
    "encryptionState.historicalBackupUnconfigured":
        "Bu mesaj bu cihaz oturum açmadan önce gönderildi. Anahtar yedeğinden geri yüklemek için kurtarma anahtarını gir.",
    "encryptionState.historicalWorkingBackup":
        "Bu mesaj bu cihaz oturum açmadan önce gönderildi ve anahtar yedeğinde bulunamadı.",
    "encryptionState.historicalNotJoined":
        "Bu mesaj sen odada değilken gönderildi.",
    "encryptionState.encryptedMessage": "🔒 Şifreli mesaj",
    "encryptionState.decryptingMessage": "Mesajın şifresi çözülüyor...",
    // src/lib/utils/eventShield.ts
    "eventShield.thisMessageSEncryptionCouldNot":
        "Bu mesajın şifrelemesi tam olarak doğrulanamadı.",
    "eventShield.encryptedByAnUnverifiedUser":
        "Doğrulanmamış bir kullanıcı tarafından şifrelenmiştir.",
    "eventShield.encryptedByADeviceNotVerified":
        "Sahibi tarafından doğrulanmamış bir cihaz tarafından şifrelenmiştir.",
    "eventShield.encryptedByAnUnknownOrDeleted":
        "Bilinmeyen veya silinmiş bir cihaz tarafından şifrelenmiştir.",
    "eventShield.theAuthenticityOfThisEncryptedMessage":
        "Bu şifrelenmiş mesajın güvenilirliği bu cihazda garanti edilemez.",
    "eventShield.theSenderWasPreviouslyVerifiedBut":
        "Gönderen daha önce doğrulanmıştı, ama kimliğini değiştirdi.",
    "eventShield.theSenderDoesnTMatchThe":
        "Gönderen, bu mesajı gönderen cihazın sahibiyle eşleşmiyor.",
    // src/lib/utils/extendedProfile.ts
    "extendedProfile.aStatusNeedsBothAnEmoji":
        "Bir durum hem bir emoji hem biraz metin gerektirir.",
    "extendedProfile.inACall": "Aramada",
    "extendedProfile.inACallForMin": "{minutes} dk aramada",
    "extendedProfile.inACallForH": "{hours} sa aramada",
    "extendedProfile.other": "Diğer",
    "extendedProfile.atMostLinks": "En fazla {MAX_CONNECTIONS} bağlantı.",
    "extendedProfile.linksMustBeHttpHttpsMailto":
        "Bağlantılar http, https, mailto veya matrix adresleri olmalı.",
    "extendedProfile.inACallForHMin": "{hours} sa {minutes} dk aramada",
    // src/lib/utils/geoErrors.ts
    "geoErrors.locationNeedsASecureHttpsConnection":
        "Konum güvenli (HTTPS) bir bağlantı gerektirir - uygulamayı https üzerinden aç.",
    "geoErrors.locationPermissionWasDeniedCheckSite":
        "Konum izni reddedildi - site izinlerini kontrol et.",
    "geoErrors.yourPositionIsUnavailableLocationOff":
        "Konumun kullanılamıyor (konum kapalı veya GPS yok).",
    "geoErrors.timedOutGettingYourLocation":
        "Konumun alınırken zaman aşımı oluştu.",
    "geoErrors.couldnTGetYourLocation": "Konumun alınamadı.",
    "geoErrors.locationIsnTAvailableInThis":
        "Bu tarayıcıda konum kullanılamıyor.",
    // src/lib/utils/joinRules.ts
    "joinRules.onlyAvailableForRoomsInsideA":
        "Yalnızca bir alan içindeki odalar için kullanılabilir",
    "joinRules.thisRoomSVersionDoesnT":
        "Bu odanın sürümü alanla kısıtlı katılmayı desteklemiyor",
    // src/lib/utils/keyBackup.ts
    "keyBackup.preparing": "Hazırlanıyor…",
    "keyBackup.fetchingYourEncryptedHistory": "Şifreli geçmişin alınıyor…",
    "keyBackup.restoringYourEncryptedHistory":
        "Şifreli geçmişin geri yükleniyor…",
    "keyBackup.restoringOfKeys":
        "{total} anahtarın {successes} tanesi geri yükleniyor…",
    "keyBackup.restoringInBackground":
        "Her anahtar daha eski mesajlarının bir toplu işini açar. Quark'ı kullanmaya devam edebilirsin: açtığın her mesaj anahtarını hemen alır, geri kalanlar arka planda tamamlanır.",
    "keyBackup.restoreFailed":
        "Yedeğinden tüm anahtarlar geri yüklenemedi. Açtığın mesajlar yine anahtarlarını alacak.",
    "keyBackup.noEncryptedHistoryToRestore":
        "Geri yüklenecek şifreli geçmiş yok",
    "keyBackup.restored":
        "{count, plural, one {# anahtar geri yüklendi} other {# anahtar geri yüklendi}}",
    "keyBackup.ofKeysRestored":
        "{total} anahtarın {imported} tanesi geri yüklendi",
    "keyBackup.notSetUp": "Ayarlanmadı",
    "keyBackup.notTrusted": "Güvenilir değil",
    "keyBackup.notConnected": "Bağlı değil",
    "keyBackup.on": "Açık",
    "keyBackup.encryptedMessageHistoryIsnTBeing":
        "Şifreli mesaj geçmişi yedeklenmiyor. Korumak için kurtarmayı ayarla.",
    "keyBackup.aBackupExistsOnTheServer":
        "Sunucuda bir yedek var, ama bu oturum henüz ona güvenmiyor.",
    "keyBackup.aBackupExistsButThisSession":
        "Bir yedek var, ama bu oturum ona bağlı değil. Geçmişini geri yüklemek için kurtarma anahtarını gir.",
    "keyBackup.messageHistoryIsBeingBackedUp":
        "Mesaj geçmişi yedekleniyor (v{version}).",
    "keyBackup.messageHistoryIsBeingBackedUp2": "Mesaj geçmişi yedekleniyor.",
    "keyBackup.noKeysBackedUpYet": "Henüz yedeklenmiş anahtar yok",
    "keyBackup.backedUp":
        "{count, plural, one {# anahtar yedeklendi} other {# anahtar yedeklendi}}",
    "keyBackup.stillToUpload":
        "{count, plural, one {Yüklenecek # anahtar kaldı} other {Yüklenecek # anahtar kaldı}}",
    "keyBackup.everythingOnThisSessionIsBacked":
        "Bu oturumdaki her şey yedeklendi",
    "keyBackup.notSet": "Ayarlanmadı",
    "keyExportSettings.exportOrImportRoomKeys":
        "Oda anahtarlarını dışa veya içe aktar",
    "keyExportSettings.aKeyFileLetsAnotherApp":
        "Bir anahtar dosyası başka bir Matrix uygulamasının ya da yeni bir oturumun şifreli mesaj geçmişini okumasını sağlar. Dosyayı ve parolasını güvenli bir yerde sakla: ikisine de sahip olan herkes mesajlarını okuyabilir.",
    "keyExportSettings.export": "Dışa Aktar",
    "keyExportSettings.import": "İçe Aktar",
    "keyExportSettings.passphrase": "Parola",
    "keyExportSettings.confirmPassphrase": "Şifreyi onayla",
    "keyExportSettings.passphrasesDontMatch": "Parolalar eşleşmiyor",
    "keyExportSettings.exportKeys": "Anahtarları dışa aktar",
    "keyExportSettings.exporting": "Dışa aktarılıyor…",
    "keyExportSettings.exported":
        "{count, plural, one {# anahtar dışa aktarıldı} other {# anahtar dışa aktarıldı}}",
    "keyExportSettings.couldNotExportYourKeys":
        "Anahtarların dışa aktarılamadı",
    "keyExportSettings.keyFile": "Anahtar dosyası",
    "keyExportSettings.importKeys": "Anahtarları içe aktar",
    "keyExportSettings.wrongPassphrase":
        "Yanlış parola veya dosya değiştirilmiş",
    "keyExportSettings.notAKeyFile":
        "Bu bir anahtar dosyası değil veya hasarlı",
    "keyExportSettings.newerFormat":
        "Bu anahtar dosyası daha yeni bir uygulama tarafından yapıldı ve burada okunamaz",
    "keyExportSettings.couldNotImportTheKeys": "Anahtarlar içe aktarılamadı",
    // src/lib/utils/keywordRules.ts
    "keywordRules.keywordCannotBeEmpty": "Anahtar sözcük boş olamaz",
    "keywordRules.keywordCannotStartWith": "Anahtar sözcük '.' ile başlayamaz",
    "keywordRules.youAlreadyHaveARuleFor":
        "Bu anahtar sözcük için zaten bir kuralın var",
    // src/lib/utils/liveAnnouncer.ts
    "liveAnnouncer.messageFrom": "{sender} kişisinden mesaj",
    "liveAnnouncer.newMessagesFrom":
        "{count, plural, one {{sender} kişisinden # yeni mesaj} other {{sender} kişisinden # yeni mesaj}}",
    "liveAnnouncer.newMessages":
        "{count, plural, one {# yeni mesaj} other {# yeni mesaj}}",
    // src/lib/utils/liveShareStop.ts
    "liveShareStop.couldnTStopSharingYourLive":
        "Canlı konum paylaşımın durdurulamadı - bu odaya hala görünür. Tekrar denemek için Durdurmayı yeniden dene'yi kullan.",
    "liveShareStop.stopping": "Durduruluyor…",
    "liveShareStop.stillSharingCouldnTStop":
        "Hala paylaşılıyor - durdurulamadı",
    "liveShareStop.youReAlreadySharingYourLive":
        "Bu odada canlı konumunu zaten paylaşıyorsun.",
    "liveShareStop.yourLastLiveLocationShareHere":
        "Buradaki son canlı konum paylaşımın henüz durmadı - yeni bir tane başlatmadan önce odanın çubuğundan durdur.",
    "liveShareStop.stop": "Dur",
    "liveShareStop.retryStop": "Durdurmayı yeniden dene",
    // src/lib/utils/location.ts
    "location.location": "Konum",
    // src/lib/utils/mediaGallery.ts
    "mediaGallery.of": "{length} içinden {value}{value2}",
    // src/lib/utils/mentionGroups.ts
    "mentionGroups.description":
        "Bir mesajda @ad yazmak gruptaki herkesi bildirir. Bir alanda yapılan gruplar o alanın her odasında çalışır.",
    "mentionGroups.create": "Yeni grup",
    "mentionGroups.name": "İsim",
    "mentionGroups.namePlaceholder": "ör. moderatörler",
    "mentionGroups.handle": "@{handle} ile bahset",
    "mentionGroups.members": "Üyeler",
    "mentionGroups.addMember": "Ekle",
    "mentionGroups.searchMembers": "Üyelerde ara veya bir Matrix kimliği gir",
    "mentionGroups.memberCount": "{count, plural, one {# üye} other {# üye}}",
    "mentionGroups.empty": "Henüz bahsetme grubu yok.",
    "mentionGroups.inheritedHeading": "Üst alanlardan",
    "mentionGroups.inheritedFrom": "{space} alanından",
    "mentionGroups.overridden": "Bu odanın grubu tarafından geçersiz kılındı",
    "mentionGroups.save": "Kaydet",
    "mentionGroups.delete": "Sil",
    "mentionGroups.cancel": "İptal",
    "mentionGroups.edit": "Düzenle",
    "mentionGroups.removeMember": "{name} kaldır",
    "mentionGroups.deleteConfirm": "@{handle} grubu silinsin mi?",
    "mentionGroups.saveFailed": "Bahsetme grubu kaydedilemedi",
    "mentionGroups.deleteFailed": "Bahsetme grubu silinemedi",
    "mentionGroups.invalidName": "Harf, rakam, - veya _ kullan",
    "mentionGroups.reservedName": "Bu ad ayrılmış",
    "mentionGroups.duplicate": "Bu adda bir grup burada zaten var",
    "mentionGroups.noPermission":
        "Burada bahsetme gruplarını düzenleme iznin yok.",
    "mentionGroups.suggestion":
        "Grup, {count, plural, one {# üye} other {# üye}}",
    // src/lib/utils/messageActionsMenu.ts
    "messageActionsMenu.edit": "Düzenle",
    "messageActionsMenu.unpin": "Sabitlemeyi kaldır",
    "messageActionsMenu.pin": "Sabitle",
    "messageActionsMenu.star": "Yıldızla",
    "messageActionsMenu.unstar": "Yıldızı kaldır",
    "messageActionsMenu.copyLink": "Mesaj bağlantısını kopyala",
    "messageActionsMenu.copyLinkAddress": "Bağlantı adresini kopyala",
    "messageActionsMenu.openLink": "Bağlantıyı aç",
    "messageActionsMenu.copyImage": "Resmi kopyala",
    "messageActionsMenu.saveImage": "Resmi kaydet",
    "messageActionsMenu.couldnTCopyImage": "Resim kopyalanamadı",
    "messageActionsMenu.couldnTCopyLinkAddress":
        "Bağlantı adresi kopyalanamadı",
    "messageActionsMenu.viewReactions": "Tepkileri görüntüle",
    "messageActionsMenu.markUnread": "Okunmamış olarak işaretle",
    "messageActionsMenu.couldNotMarkUnread": "Okunmadı işaretlenemedi",
    "messageActionsMenu.viewEditHistory": "Düzenlemeleri görmek için tıkla",
    "messageActionsMenu.report": "Şikayet et",
    "roomSettings.readReceipts": "Okundu bilgisi",
    "roomSettings.readReceiptsRoomHelp":
        "Diğer üyelerin bu odada hangi mesajları okuduğunu görüp göremeyeceğini seç.",
    "roomSettings.readReceiptsSpaceHelp":
        "Diğer üyelerin bu alanda ve odalarında hangi mesajları okuduğunu görüp göremeyeceğini seç. Odanın kendi seçimi önceliklidir.",
    "roomSettings.readReceiptsDefaultShare":
        "Gizlilik ayarlarını izler, şu anda başkalarıyla paylaşılıyor",
    "roomSettings.readReceiptsDefaultHide":
        "Gizlilik ayarlarını izler, şu anda başkalarından gizli",
    "roomSettings.readReceiptsShare": "Okuma makbuzlarımı paylaş",
    "roomSettings.readReceiptsShareDesc":
        "Başkaları hangi mesajları okuduğunu görebilir.",
    "roomSettings.readReceiptsHide": "Okuma makbuzlarımı gizle",
    "roomSettings.readReceiptsHideDesc":
        "Okunmamış durumun yine eşitlenir, ama başkaları ne okuduğunu göremez.",
    "privacySafetySettings.receiptsOverrideHint":
        "Odalar ve alanlar bunu Bildirim ayarlarında geçersiz kılabilir.",
    "messageActionsMenu.copyText": "Mesaj metnini kopyala",
    "messageActionsMenu.textCopied": "Mesaj metni kopyalandı",
    "messageActionsMenu.couldnTCopyText": "Mesaj metni kopyalanamadı",
    "messageActionsMenu.selectHint": "Bir kısmını seçmek için metne bas ve tut",
    "messageActionsMenu.selectMessages": "Mesaj seç",
    // src/lib/components/messages/MessageSelectionBar.svelte
    "messageSelection.count": "{count} seçildi",
    "messageSelection.exit": "Seçimi iptal et",
    "messageSelection.toolbar": "Mesaj seçimi",
    "messageSelection.copied":
        "{count, plural, one {# mesaj kopyalandı} other {# mesaj kopyalandı}}",
    "messageSelection.copyFailed": "Seçili mesajlar kopyalanamadı",
    "messageSelection.confirmDelete":
        "{count, plural, one {# mesaj silinsin mi? Bu geri alınamaz.} other {# mesaj silinsin mi? Bu geri alınamaz.}}",
    "messageSelection.confirmSkipped":
        "{count, plural, one {Bunlardan # tanesini sen silemezsin ve atlanacak.} other {Bunlardan # tanesini sen silemezsin ve atlanacak.}}",
    "messageSelection.deleted":
        "{count, plural, one {# mesaj silindi} other {# mesaj silindi}}",
    "messageSelection.deleteFailed":
        "{count, plural, one {# mesaj silinemedi} other {# mesaj silinemedi}}",
    "messageSelection.skipped":
        "{count, plural, one {Silemeyeceğin # mesaj atlandı} other {Silemeyeceğin # mesaj atlandı}}",
    // src/lib/utils/messageDisplay.ts
    "messageDisplay.systemDefault": "Sistem varsayılanı",
    // src/lib/utils/micErrorMessage.ts
    "micErrorMessage.microphoneAccessIsBlockedAllowIt":
        "Mikrofon erişimi engelli - konuşmak için tarayıcı veya sistem ayarlarında izin ver",
    "micErrorMessage.noMicrophoneFoundConnectOneOr":
        "Mikrofon bulunamadı - konuşmak için bir tane bağla veya başka bir giriş cihazı seç",
    "micErrorMessage.couldNotOpenYourMicrophoneAnother":
        "Mikrofonun açılamadı - başka bir uygulama kullanıyor olabilir",
    // src/lib/utils/mutePowerLevel.ts
    "mutePowerLevel.enterAPowerLevel": "Bir güç seviyesi gir",
    "mutePowerLevel.mustBeAWholeNumber": "Tam sayı olmalı",
    "mutePowerLevel.useToMute": "Sessize almak için {MUTE_POWER_LEVEL} kullan",
    "mutePowerLevel.youCanTSetALevel":
        "Kendi seviyenden ({ceiling}) yüksek bir seviye ayarlayamazsın",
    // src/lib/utils/notifActions.ts
    "notifActions.reply": "Yanıtla",
    "notifActions.reply2": "Yanıtla…",
    "notifActions.markAsRead": "Okundu olarak işaretle",
    // src/lib/utils/notificationPrivacy.ts
    "notificationPrivacy.sentAMessage": "bir mesaj gönderdi",
    "notificationPrivacy.sentAnUpdate": "bir güncelleme gönderdi",
    "notificationPrivacy.newMessage": "Yeni mesaj",
    // src/lib/utils/notifyPermission.ts
    "notifyPermission.notificationsAreBlockedSoIncomingCalls":
        "Bildirimler engelli, bu yüzden bu pencere gizliyken gelen aramalar seni uyarmaz. Sistem ayarlarında bildirimlerin engelini kaldır.",
    "notifyPermission.thisBrowserCanTShowCall":
        "Bu tarayıcı pencere gizliyken arama uyarıları gösteremez.",
    // src/lib/utils/pollContent.ts
    "pollContent.addAQuestion": "Bir soru ekle.",
    "pollContent.addAtLeastTwoOptions": "En az iki seçenek ekle.",
    "pollContent.atMostOptions": "En fazla {MAX_ANSWERS} seçenek.",
    "pollContent.invalidNumberOfSelections": "Geçersiz seçim sayısı.",
    "pollContent.thePollHasEnded": "Anket bitti.",
    // src/lib/utils/powerLevels.ts
    "powerLevels.enterAPowerLevel": "Bir güç seviyesi gir",
    "powerLevels.mustBeAWholeNumber": "Tam sayı olmalı",
    "powerLevels.mustBe0OrHigher": "0 veya daha yüksek olmalı",
    "powerLevels.youCanTSetALevel":
        "Kendi seviyenden ({ceiling}) yüksek bir seviye ayarlayamazsın",
    // src/lib/utils/presence.ts
    "presence.online": "Çevrimiçi",
    "presence.away": "Uzakta",
    "presence.offline": "Çevrimdışı",
    "presence.seenAsOnlineWhileTheApp":
        "Uygulama eşitlenirken çevrimiçi görünür",
    "presence.shownAsIdleToOtherUsers": "Diğer kullanıcılara boşta görünür",
    "presence.doNotDisturb": "Rahatsız Etmeyin",
    "presence.doNotDisturbDescription":
        "Tüm cihazlarında bildirimleri ve aramaları susturur",
    "presence.invisible": "Görünmez",
    "presence.invisibleHidesActivity":
        "Görünmez ayrıca okuma makbuzlarını ve yazıyor bilgini diğer kullanıcılardan gizler.",
    "presence.unsupportedByServer":
        "Bu ana sunucu durumu desteklemiyor, bu yüzden ayarlanacak bir durum yok.",
    "presence.shareViaProfile": "Durumumu profilimden paylaş",
    "presence.shareViaProfileDescription":
        "Bu ana sunucuda durum kapalı. Quark bunun yerine durumunu bir profil alanında yayımlayabilir. Diğer Quark kullanıcıları bunu görür ve profilini okuyabilen herkes de görebilir.",
    "presence.appearOfflineToOtherUsers":
        "Diğer kullanıcılara çevrimdışı görün",
    // src/lib/utils/pushRuleWrite.ts
    "pushRuleWrite.yourHomeserverHasNoNotificationRule":
        'Ana sunucunda "{label}" bildirim kuralı yok, bu yüzden değiştirilemedi.',
    "pushRuleWrite.yourHomeserverRejectedTheChangeTo":
        'Ana sunucun "{label}" bildirimlerindeki değişikliği reddetti.',
    "pushRuleWrite.notificationsDidNotChangeOnYour":
        '"{label}" bildirimleri ana sunucunda değişmedi.',
    "pushRuleWrite.couldNotSaveNotificationsCheckYour":
        '"{label}" bildirimleri kaydedilemedi. Bağlantını kontrol et ve tekrar dene.',
    // src/lib/utils/pusherVerification.ts
    "pusherVerification.noGatewayUrl": "(ağ geçidi URL'si yok)",
    // src/lib/utils/recoveryPassphrase.ts
    "recoveryPassphrase.enterAPassphrase": "Bir parola gir.",
    "recoveryPassphrase.useAtLeastCharacters":
        "En az {MIN_PASSPHRASE_LENGTH} karakter kullan.",
    // src/lib/utils/reportMessage.ts
    "reportMessage.failedToSendReport": "Bildirim gönderilemedi",
    // src/lib/utils/roomAliases.ts
    "roomAliases.enterAnAddress": "Bir adres gir.",
    "roomAliases.addressesCannotContainSpaces": "Adresler boşluk içeremez.",
    "roomAliases.addressesCannotContain": "Adresler ':' içeremez.",
    "roomAliases.addressesCannotContain2": "Adresler '#' içeremez.",
    "roomAliases.addressesCannotContainControlCharacters":
        "Adresler denetim karakterleri içeremez.",
    "roomAliases.addressIsTooLongMaxCharacters":
        "Adres çok uzun (en fazla {MAX_ALIAS_LENGTH} karakter).",
    "roomAliases.thatAddressAlreadyExists": "Bu adres zaten var.",
    // src/lib/utils/roomCreationOutcome.ts
    "roomCreationOutcome.theServerRejectedTheChange":
        "sunucu değişikliği reddetti",
    "roomCreationOutcome.theRoomWasCreatedButAdding":
        "Oda oluşturuldu, ama alana eklenmesi başarısız oldu: {detailSentence}",
    "roomCreationOutcome.theDirectMessageWasCreatedBut":
        "Doğrudan mesaj oluşturuldu, ama DM listene kaydedilmesi başarısız oldu: {detailSentence} Yeniden denenene kadar normal bir oda gibi görünebilir.",
    "roomCreationOutcome.theRoomWasCreatedButAdding2":
        "Oda oluşturuldu, ama alana eklenmesi henüz onaylanmadı - hala kaydediliyor olabilir. Oda alanda görünmezse yeniden dene.",
    "roomCreationOutcome.theDirectMessageWasCreatedBut2":
        "Doğrudan mesaj oluşturuldu, ama DM listene kaydedilmesi henüz onaylanmadı - hala kaydediliyor olabilir. DM listende görünmezse yeniden dene.",
    // src/lib/utils/roomEncryption.ts
    "roomEncryption.thisRoomIsAlreadyEncrypted": "Bu oda zaten şifreli.",
    "roomEncryption.youNeedPowerLevelToEnable":
        "Şifrelemeyi etkinleştirmek için {required} güç seviyesi gerekiyor.",
    "roomEncryption.youAlreadyHaveADirectMessage":
        "Bu kullanıcıyla zaten bir doğrudan mesajın var ve şifreli değil. Şifreleme otomatik eklenemez - onu aç ve odanın Güvenlik ayarlarından aç.",
    "roomEncryption.enableEncryptionWarning":
        "Şifreleme açıldıktan sonra kapatılamaz. Yeni mesajları okumak için herkesin şifrelemeyi destekleyen bir istemciye ihtiyacı olacak.",
    // src/lib/utils/roomHeaderMenu.ts
    "roomHeaderMenu.threads": "Konular",
    "roomHeaderMenu.pinnedMessages": "Sabitlenmiş mesajlar",
    "roomHeaderMenu.notificationsInbox": "Bildirim gelen kutusu",
    "roomHeaderMenu.mediaAndFiles": "Medya ve dosyalar",
    "roomHeaderMenu.memberList": "Üye listesi",
    "roomHeaderMenu.widgets": "Widget'lar",
    // src/lib/utils/roomMedia.ts
    "roomMedia.image": "Resim",
    "roomMedia.video": "Video",
    "roomMedia.file": "Dosya",
    "roomMedia.audio": "Ses",
    "roomMedia.kb": "{toFixed} KB",
    "roomMedia.mb": "{toFixed} MB",
    "roomMedia.gb": "{toFixed} GB",
    // src/lib/utils/roomSettingsNav.ts
    "roomSettingsNav.general": "Genel",
    "roomSettingsNav.access": "Erişim",
    "roomSettingsNav.security": "Güvenlik",
    "roomSettingsNav.permissions": "İzinler",
    "roomSettingsNav.members": "Üyeler",
    "roomSettingsNav.emotes": "İfadeler",
    "roomSettingsNav.audit": "Denetim günlüğü",
    "roomSettingsNav.rooms": "Odalar",
    "roomSettingsNav.mentionGroups": "Bahsetme grupları",
    // src/lib/utils/roomStateTrust.ts
    "roomStateTrust.unverifiedRoomState": "Doğrulanmamış oda durumu",
    "roomStateTrust.unverifiedRoomStateTooltip":
        "Bu odanın bazı ayrıntıları (roller, üyelik ve izinler) doğrudan sunucudan alındı ve eşitleme yoluyla onaylanmadı, bu yüzden yanlış olabilir. Burada gösterilene bakılmaksızın işlemler yine sunucu tarafından zorunlu kılınır.",
    // src/lib/utils/roomUpgrade.ts
    "roomUpgrade.theServerSRecommendedRoomVersion":
        "Sunucunun önerdiği oda sürümü kullanılamıyor.",
    "roomUpgrade.thisRoomIsOnTheLatest":
        "Bu oda en son sürümde (v{recommendedVersion}).",
    "roomUpgrade.youDonTHavePermissionTo": "Bu odayı yükseltme iznin yok.",
    // src/lib/utils/saveFile.ts
    "saveFile.savedToDownloads": "İndirilenler'e kaydedildi",
    // src/lib/utils/securityStatusView.ts
    "securityStatusView.couldnTReadThisAccountS":
        "Bu hesabın şifreleme durumu okunamadı. Buradaki hiçbir şey yüklenene kadar güvenilir değil - kurtarmayı henüz ayarlama veya sıfırlama.",
    "securityStatusView.encryptionIsnTReadyOnThis":
        "Bu oturumda şifreleme henüz hazır değil. Sürerse yeniden yükle.",
    // src/lib/utils/serverAcl.ts
    "serverAcl.allowListIsEmptyWhichDenies":
        "İzin listesi boş, bu da tüm sunucuların federasyona katılmasını engeller.",
    "serverAcl.denyListContainsWhichBansAll":
        "Ret listesi * içeriyor, bu da tüm sunucuları yasaklar.",
    "serverAcl.thisConfigurationBansYourOwnServer":
        "Bu yapılandırma kendi sunucunu ({ownServerName}) yasaklıyor, bu da federasyonu bozar.",
    // src/lib/utils/serverCapabilities.ts
    "serverCapabilities.crossSigningE2ee": "Çapraz imzalama (E2EE)",
    "serverCapabilities.privateReadReceipts": "Özel okuma makbuzları",
    "serverCapabilities.threadedRelations": "Konulu ilişkiler",
    "serverCapabilities.spaceSummaries": "Alan özetleri",
    "serverCapabilities.busyPresence": "Meşgul durumu",
    "serverCapabilities.dehydratedDevices": "Susuzlaştırılmış cihazlar",
    "serverCapabilities.filterPublicRoomsByType":
        "Herkese açık odaları türe göre süz",
    "serverCapabilities.authenticatedMedia": "Doğrulanmış medya",
    "serverCapabilities.intentionalMentions": "Amaçlı bahsetmeler",
    "serverCapabilities.slidingSyncSimplified":
        "Kayan eşitleme (basitleştirilmiş)",
    "serverCapabilities.sharedRoomsWithAUser": "Bir kullanıcıyla ortak odalar",
    // src/lib/utils/settingsNav.ts
    "settingsNav.account": "Hesap",
    "settingsNav.securitySessions": "Güvenlik ve Oturumlar",
    "settingsNav.privacySafety": "Gizlilik ve Güvenlik",
    "settingsNav.app": "Uygulama",
    "settingsNav.appearance": "Görünüm",
    "settingsNav.messagesMedia": "Mesajlar ve Medya",
    "settingsNav.voiceVideo": "Ses & Video",
    "settingsNav.emotes": "İfadeler",
    "settingsNav.advanced": "Gelişmiş",
    "settingsNav.general": "Genel",
    "settingsNav.plugins": "Eklentiler",
    "settingsNav.server": "Sunucu",
    "settingsNav.about": "Hakkında",
    "settingsNav.debug": "Hata Ayıklama",
    // src/lib/utils/settingsSearch.ts
    "settingsSearch.displayName": "Görünen ad",
    "settingsSearch.avatar": "Avatar",
    "settingsSearch.presence": "Mevcudiyet",
    "settingsSearch.changePassword": "Şifre Değiştir",
    "settingsSearch.logOut": "Çıkış yap",
    "settingsSearch.deactivateAccount": "Hesabı Devre Dışı Bırak",
    "settingsSearch.sessions": "Oturumlar",
    "settingsSearch.encryptNewDirectMessages":
        "Yeni doğrudan mesajları şifrele",
    "settingsSearch.onlySendToVerifiedDevices":
        "Yalnızca doğrulanmış cihazlara gönder",
    "settingsSearch.setUpRecovery": "Kurtarmayı ayarla",
    "settingsSearch.restoreMessageHistory": "Mesaj geçmişini geri yükle",
    "settingsSearch.verifyThisSession": "Bu oturumu doğrula",
    "settingsSearch.rightAlignMyMessages": "Mesajlarımı sağa hizala",
    "settingsSearch.showWhenIAmInA": "Aramada olduğumu göster",
    "settingsSearch.showNameColours": "İsim renklerini göster",
    "settingsSearch.highlightMentions": "Bahsetmeleri vurgula",
    "settingsSearch.textSize": "Metin boyutu",
    "settingsSearch.font": "Yazı tipi",
    "settingsSearch.themePresets": "Tema hazır ayarları",
    "settingsSearch.importExportTheme": "Temayı içe / dışa aktar",
    "settingsSearch.timeFormat": "Saat biçimi",
    "settingsSearch.dateFormat": "Tarih biçimi",
    "settingsSearch.showMatrixIds": "Matrix kimliklerini göster",
    "settingsSearch.showJoinEvents": "Katılma olaylarını göster",
    "settingsSearch.showLeaveEvents": "Ayrılma olaylarını göster",
    "settingsSearch.readReceiptAvatars": "Okuma makbuzu avatarları",
    "settingsSearch.linkPreviews": "Bağlantı önizlemeleri",
    "settingsSearch.gifPickerMedia": "GIF seçici medyası",
    "settingsSearch.linkPreviewMedia": "Bağlantı önizleme medyası",
    "settingsSearch.autoplayGifVideos": "GIF videolarını otomatik oynat",
    "settingsSearch.pauseVideosOffScreen": "Ekran dışındaki videoları duraklat",
    "settingsSearch.sendVideosThatStreamFaster":
        "Daha hızlı akış için video gönder",
    "settingsSearch.sendPhotosThatAppearSooner":
        "Daha erken görünen fotoğraf gönder",
    "settingsSearch.removeLocationAndMetadata":
        "Yüklemelerden konum ve diğer üst verileri kaldır",
    "settingsSearch.sendGifsAsGifv": "GIF'leri GIF videosu olarak gönder",
    "settingsSearch.hideRecentEmoji": "Son kullanılan emoji bölümünü gizle",
    "settingsSearch.recentEmojiCount": "Son kullanılan emoji sayısı",
    "settingsSearch.quickReactions": "Hızlı tepkiler",
    "settingsSearch.holdToOpenMessageMenu":
        "Mesaj menüsünü açmak için bas ve tut",
    "settingsSearch.checkSpelling": "Yazımı denetle",
    "settingsSearch.gifDefaultTab": "GIF varsayılan sekmesi",
    "settingsSearch.minimiseToTrayOnClose": "Kapatınca tepsiye küçült",
    "settingsSearch.richPresence": "Zengin durum",
    "settingsSearch.runAtStartup": "Açılışta çalıştır",
    "settingsSearch.startMinimized": "Tepsiye küçültülmüş başlat",
    "settingsSearch.proxy": "Vekil sunucu",
    "settingsSearch.reduceMotion": "Hareketi azalt",
    "settingsSearch.splitHomeDms": "Doğrudan mesajları Ana sayfadan ayır",
    "settingsSearch.spaceClickOverview":
        "Oda açmak yerine alan genel görünümünü göster",
    "settingsSearch.keepRoomListOpen": "Oda listesini açık tut",
    "settingsSearch.roomListStyle": "Oda listesi stili",
    "settingsSearch.customEmotes": "Özel ifadeler",
    "settingsSearch.pushNotificationsPermission": "İtme bildirimleri izni",
    "settingsSearch.notificationSound": "Bildirim sesi",
    "settingsSearch.desktopAlertsPopUpAndTaskbar":
        "Masaüstü uyarıları (açılır pencere ve görev çubuğu yanıp sönmesi)",
    "settingsSearch.popUpNotifications": "Açılır bildirimler",
    "settingsSearch.quietOnMyOtherDevices": "Diğer cihazlarımda sessiz",
    "settingsSearch.privateReadReceipts": "Özel okuma makbuzları",
    "settingsSearch.hideMessageTextInNotifications":
        "Bildirimlerde mesaj metnini gizle",
    "settingsSearch.notificationRules": "Bildirim kuralları",
    "settingsSearch.keywordHighlights": "Anahtar sözcük vurguları",
    "settingsSearch.inputDevice": "Giriş cihazı",
    "settingsSearch.outputDevice": "Çıkış cihazı",
    "settingsSearch.camera": "Kamera",
    "settingsSearch.noiseSuppression": "Gürültü bastırma",
    "settingsSearch.echoCancellation": "Yankı giderme",
    "settingsSearch.autoGainControl": "Otomatik kazanç denetimi",
    "settingsSearch.normalizeVoices": "Ses düzeylerini eşitle",
    "settingsSearch.normalizeSoundboard": "Ses panosu ses düzeylerini eşitle",
    "settingsSearch.shareVocalCut": "Sesleri paylaşılan ses üzerinde net tut",
    "settingsSearch.mirrorMyCamera": "Kameramı aynala",
    "settingsSearch.videoCodec": "Video codec'i",
    "settingsSearch.noiseSuppressionGpu": "GPU hızlandırma",
    "settingsSearch.adaptiveStream": "Uyarlanabilir video kalitesi",
    "settingsSearch.callVolume": "Arama ses düzeyi",
    "settingsSearch.customJoinSounds": "Başkalarının katılma seslerini çal",
    "settingsSearch.yourJoinSound": "Katılım sesin",
    "settingsSearch.playCallSounds": "Arama seslerini çal",
    "settingsSearch.ringForIncomingDmCalls": "Gelen DM aramalarında çal",
    "settingsSearch.blockedUsers": "Engellenen kullanıcılar",
    "settingsSearch.hiddenStickerSenders": "Çıkartmaları gizlenen gönderenler",
    "settingsSearch.serverCapabilities": "Sunucu yetenekleri",
    "settingsSearch.plugins": "Eklentiler",
    "settingsSearch.syncPlugins": "Eklentileri eşitle",
    "settingsSearch.checkForUpdates": "Güncellemeleri denetle",
    "settingsSearch.clearCache": "Önbelleği temizle",
    "settingsSearch.showAllEvents": "Tüm olayları göster",
    "settingsSearch.orderHints": "Mesaj sırası ipuçları",
    "settingsSearch.disableGallerySend": "Galerileri gönderme",
    "settingsSearch.preUploadAttachments": "Göndermeden önce ekleri yükle",
    "settingsSearch.stickyCallMembership": "Sabit arama üyeliği",
    "settingsSearch.pushDiagnostics": "İtme tanılamaları",
    "settingsSearch.pushService": "İtme hizmeti (UnifiedPush / Firebase)",
    "settingsSearch.language": "Dil ve bölge",
    // src/lib/utils/slashCommands.ts
    "slashCommands.createAPoll": "Anket oluştur",
    "slashCommands.shareYourLocation": "Konumunu paylaş",
    "slashCommands.joinARoomByAddress": "Adresle bir odaya katıl",
    "slashCommands.leaveTheCurrentRoom": "Geçerli odadan ayrıl",
    "slashCommands.inviteAUserToThisRoom": "Bir kullanıcıyı bu odaya davet et",
    "slashCommands.setTheRoomTopic": "Oda konusunu ayarla",
    "slashCommands.removeAUserFromThisRoom": "Bir kullanıcıyı bu odadan çıkar",
    "slashCommands.userServerReason": "<@kullanici:sunucu> [neden]",
    "slashCommands.banAUserFromThisRoom": "Bir kullanıcıyı bu odadan yasakla",
    "slashCommands.setYourDisplayName": "Görünen adını ayarla",
    "slashCommands.displayName": "<görünen ad>",
    "slashCommands.setAUserSPowerLevel":
        "Bir kullanıcının güç seviyesini ayarla",
    "slashCommands.userServerLevel": "<@kullanici:sunucu> [seviye]",
    "slashCommands.resetAUserSPowerLevel":
        "Bir kullanıcının güç seviyesini varsayılana sıfırla",
    "slashCommands.discardSession":
        "İnsanlar seninkileri okuyamıyorsa sonraki mesajın için yeni bir oda anahtarı kullan",
    "slashCommands.addAWidgetToThisRoom": "Bu odaya bir widget ekle",
    "slashCommands.usage": "Kullanım: /{name} {argHint}",
    "slashCommands.usage2": "Kullanım: /{name}",
    // src/lib/utils/syncStatus.ts
    "syncStatus.connected": "Bağlı",
    "syncStatus.reconnecting": "Yeniden bağlanılıyor…",
    "syncStatus.connectionError": "Bağlantı hatası",
    "syncStatus.offline": "Çevrimdışı",
    "syncStatus.connecting": "Bağlanılıyor…",
    // src/lib/utils/themePalette.ts
    "themePalette.accent": "Vurgu",
    "themePalette.background": "Arka plan",
    "themePalette.secondaryBackground": "İkincil arka plan",
    "themePalette.tertiaryBackground": "Üçüncül arka plan",
    "themePalette.hoverBackground": "Üzerine gelme arka planı",
    "themePalette.selectedBackground": "Seçili arka plan",
    "themePalette.primaryText": "Birincil metin",
    "themePalette.secondaryText": "İkincil metin",
    "themePalette.mutedText": "Soluk metin",
    "themePalette.danger": "Tehlike",
    "themePalette.positive": "Olumlu",
    "themePalette.mentionHighlight": "Bahsetme vurgusu",
    "themePalette.link": "Bağlantı",
    "themePalette.warning": "Uyarı",
    "themePalette.onlineStatus": "Çevrimiçi durumu",
    "themePalette.idleStatus": "Boşta durumu",
    "themePalette.doNotDisturbStatus": "Rahatsız etmeyin durumu",
    "themePalette.offlineStatus": "Çevrimdışı durumu",
    "themePalette.divider": "Ayırıcı",
    "themePalette.spoilerBackground": "Spoiler arka planı",
    "themePalette.ownMessageBubble": "Kendi mesaj balonun",
    "themePalette.primaryTextOnBackground": "Arka planda birincil metin",
    "themePalette.secondaryTextOnBackground": "Arka planda ikincil metin",
    "themePalette.mutedTextOnTertiaryBackground":
        "Üçüncül arka planda soluk metin",
    "themePalette.whiteTextOnAccentButtons": "Vurgu düğmelerinde beyaz metin",
    "themePalette.whiteTextOnDangerButtons": "Tehlike düğmelerinde beyaz metin",
    "themePalette.whiteTextOnOwnBubble": "Kendi balonunda beyaz metin",
    // src/lib/utils/themePreset.ts
    "themePreset.copy": "{newName} (Kopya)",
    // src/lib/utils/threadList.ts
    "threadList.noPreview": "(önizleme yok)",
    // src/lib/utils/timeFormat.ts
    "timeFormat.yesterdayAt": "Dün saat {time}",
    "timeFormat.today": "Bugün",
    "timeFormat.yesterday": "Dün",
    "timeFormat.separatorDatePattern": "EEEE, d MMMM yyyy",
    "timeFormat.monthDayPattern": "d MMM",
    "timeFormat.compactDateTime": "{date}, {time}",
    // src/lib/utils/updateStatus.ts
    "updateStatus.checkingForUpdates": "Güncellemeler denetleniyor…",
    "updateStatus.youReOnTheLatestVersion":
        "En son sürümü kullanıyorsun{versionSuffix}",
    "updateStatus.checkForUpdates": "Güncellemeleri denetle",
    "updateStatus.updateAvailable": "Güncelleme var{versionSuffix}",
    "updateStatus.lastInstallFailed":
        "Güncelleme{versionSuffix} geçen sefer yüklenmedi",
    "updateStatus.downloadInstall": "İndir ve yükle",
    "updateStatus.downloadingV": "v{version} indiriliyor",
    "updateStatus.downloadingUpdate": "Güncelleme indiriliyor",
    "updateStatus.updateReadyInstall":
        "Güncelleme hazır{versionSuffix} - Yükle",
    "updateStatus.install": "Yükle",
    "updateStatus.updateReadyRestartToApply":
        "Güncelleme hazır{versionSuffix} - uygulamak için yeniden başlat",
    "updateStatus.restartToApply": "Uygulamak için yeniden başlat",
    "updateStatus.reopenToApply":
        "Güncelleme yüklendi{versionSuffix}. Bitirmek için Quark'tan çık ve yeniden aç",
    "updateStatus.updateReadyReloadToApply":
        "Güncelleme hazır{versionSuffix} - uygulamak için yeniden yükle",
    "updateStatus.reloadToApply": "Uygulamak için yeniden yükle",
    "updateStatus.aNewVersionIsAvailable":
        "Yeni bir sürüm mevcut{versionSuffix}",
    "updateStatus.openReleasePage": "Sürüm sayfasını aç",
    "updateStatus.flatpakManualUpdate":
        "Güncelleme var{versionSuffix}. Yazılım merkezinden veya flatpak update ile yükle",
    "updateStatus.flatpakNeedsPermissions":
        "Güncelleme var{versionSuffix}. Yeni izinler gerektiriyor, Flatpak bunları yalnızca yazılım merkezin veya flatpak update üzerinden verir",
    "updateStatus.flatpakUpdateDeclined":
        "Güncelleme var{versionSuffix}. Otomatik Flatpak güncellemeleri reddedildi, bu yüzden yazılım merkezinden veya flatpak update ile yükle",
    "updateStatus.flatpakNoPortal":
        "Güncelleme var{versionSuffix}. Bu Flatpak sürümü uygulamaları kendisi güncelleyemez; yazılım merkezinden veya flatpak update ile yükle",
    "updateStatus.packageManagerUpdate":
        "Güncelleme var{versionSuffix}. {manager} ile güncelle",
    "updateStatus.updateCheckFailed": "Güncelleme denetimi başarısız",
    "updateStatus.checkForUpdatesToInstallThe":
        "En son sürümü yüklemek için güncellemeleri denetle.",
    // src/lib/utils/uploadLimits.ts
    "uploadLimits.mb": "{round} MB",
    "uploadLimits.kb": "{round} KB",
    "uploadLimits.exceedsTheServerSUploadLimit":
        '"{fileName}" sunucunun {formatByteLimit} yükleme sınırını aşıyor',
    // src/lib/utils/verificationMessage.ts
    "verificationMessage.verificationRequestSent":
        "Doğrulama isteği gönderildi",
    "verificationMessage.waitingForThemToAccept":
        "Onların kabul etmesi bekleniyor…",
    "verificationMessage.noLongerPending": "Artık beklemede değil",
    "verificationMessage.wantsToVerify": "{senderName} doğrulamak istiyor",
    "verificationMessage.compareEmojiToConfirmThisIs":
        "Gerçekten o olduğunu doğrulamak için emojileri karşılaştır",
    "verificationMessage.sentAVerificationRequest":
        "{senderName} bir doğrulama isteği gönderdi",
    // src/lib/utils/verificationStatus.ts
    "verificationStatus.checkingEncryption": "Şifreleme denetleniyor…",
    "verificationStatus.encryptionUnavailable": "Şifreleme kullanılamıyor",
    "verificationStatus.statusUnavailable": "Durum kullanılamıyor",
    "verificationStatus.verified": "Doğrulanmış",
    "verificationStatus.thisSessionIsVerifiedAndEncryption":
        "Bu oturum doğrulandı ve şifreleme tamamen ayarlandı.",
    "verificationStatus.notSetUp": "Ayarlanmadı",
    "verificationStatus.setUpEncryptionToSecureYour":
        "Mesajlarını cihazlar arasında korumak için şifrelemeyi ayarla.",
    "verificationStatus.setUp": "Ayarla",
    "verificationStatus.encryptionSetupIncomplete":
        "Şifreleme kurulumu tamamlanmadı",
    "verificationStatus.thisSessionIsVerifiedButEncryption":
        "Bu oturum doğrulandı, ama şifreleme kurulumu tamamlanmadı.",
    "verificationStatus.finishSetup": "Kurulumu tamamla",
    "verificationStatus.unverified": "Doğrulanmamış",
    "verificationStatus.thisSessionIsnTVerifiedYet":
        "Bu oturum henüz doğrulanmadı.",
    // src/routes/+layout.svelte
    "rootLayout.linkCopied": "Bağlantı kopyalandı",
    // src/routes/+page.svelte
    "rootPage.failedToReconnectPleaseLogIn":
        "Yeniden bağlanılamadı. Lütfen tekrar oturum aç.",
    "rootPage.sessionOpenInAnotherTab":
        "Bu oturum başka bir sekmede açık. Bu sekme, o kapanınca devam edecek.",
    "rootPage.signedInButSyncingCouldNot":
        "Oturum açıldı, ama eşitleme başlatılamadı. Lütfen tekrar dene.",
    "rootPage.yourSessionHasExpiredPleaseSign":
        "Oturumunun süresi doldu. Lütfen tekrar oturum aç.",
    // ownStatus
    "ownStatus.profileField": "{key} profil alanı",
    "ownStatus.theServerStillHas": "Sunucuda hala şunlar var: {leftovers}",
    "messageInput.directFile": "Doğrudan",
    "messageInput.directFileHint":
        "Gönder'e bastığında doğrudan gönderilir, yüklenmez.",
    "messageInput.sendDirectly": "Doğrudan gönder",
    "messageInput.formattingToolbar": "Biçimlendirme",
    "messageInput.formattingBold": "Kalın",
    "messageInput.formattingItalic": "İtalik",
    "messageInput.formattingStrikethrough": "Üstü çizili",
    "messageInput.formattingCode": "Tek yazı tipi",
    "messageItem.replyPreviewFileOffer": "Dosya önerisi",
    "fileOffer.unavailable":
        "Bu dosya önerisi Quark'ın bu sürümü tarafından okunamıyor.",
    "fileOffer.details": "{size}, doğrudan gönderildi",
    "fileOffer.waiting": "Birinin kabul etmesi bekleniyor. Quark'ı açık tut.",
    "fileOffer.fromElsewhere": "Oturumlarından biri tarafından önerildi.",
    "fileOffer.gone": "Artık bu oturumdan kullanılamıyor.",
    "fileOffer.expired": "Bu önerinin süresi doldu.",
    "fileOffer.accept": "Kabul Et",
    "fileOffer.retry": "Yeniden deneyin",
    "fileOffer.cancel": "İptal",
    "fileOffer.withdraw": "Geri çek",
    "fileOffer.connecting": "Gönderene bağlanılıyor...",
    "fileOffer.preparingReceive": "Gönderenin dosyayı hazırlaması bekleniyor",
    "fileOffer.preparingSend": "Dosya hazırlanıyor",
    "fileOffer.acceptedElsewhere":
        "Diğer cihazlarından birinde kabul edildi ({device})",
    "fileOffer.untrusted":
        "Bu öneriye güvenilemez: adını verdiği cihazdan gelmedi.",
    "fileOffer.progress": "{total} içinden {done}, {rate}/sn",
    "fileOffer.verifying": "Dosya doğrulanıyor...",
    "fileOffer.savedDone": "Dosya kaydedildi ve doğrulandı.",
    "fileOffer.sentDone": "{peer} kişisine teslim edildi.",
    "fileOffer.sendingTo": "{peer} kişisine",
    "fileOffer.cancelled": "Aktarım iptal edildi.",
    "fileOffer.failedOffline":
        "Gönderen kullanılamıyor. Quark'ın açık olması gerekiyor.",
    "fileOffer.failedRefused": "Gönderenin oturumu bu aktarımı reddetti.",
    "fileOffer.failedNoRelay":
        "Eşten eşe bağlantılar için bir aktarıcı sunucu gerekli, ama aktarıcı (TURN) sunucusu yok, bu yüzden dosya bir IP adresi göstermeden gönderilemez.",
    "fileOffer.failedConnection": "Bağlantı kesildi.",
    "fileOffer.failedStalled": "Aktarım ilerleme kaydetmeyi durdurdu.",
    "fileOffer.failedCorrupt": "Dosya yolda değiştirildi, bu yüzden atıldı.",
    "fileOffer.failedWrite": "Dosya yazılamadı. Disk dolu mu?",
    "fileOffer.failedStorageFull": "Bu dosya için yeterli depolama yok.",
    "fileOffer.failedHash": "Tamamlanan dosya eşleşmedi, bu yüzden atıldı.",
    "fileOffer.failedUnsupported":
        "Bu cihaz doğrudan aktarımları henüz kaydedemiyor.",
    "ownStatus.statusClearedButPresenceRemains":
        'Durum temizlendi, ama sunucu hala "{presenceLeft}" durum mesajını gösteriyor. Muhtemelen bu hesabın başka bir oturumu (başka bir uygulama veya istemci) tarafından ayarlanmış - orada temizle veya o oturumu kapat.',
    "qrLogin.failed": "QR ile oturum açma başarısız. Lütfen tekrar dene.",
    "qrLogin.cancelled": "QR ile oturum açma iptal edildi.",
    "qrLogin.cancelledOther": "Diğer cihaz oturum açmayı iptal etti.",
    "qrLogin.insecure":
        "Diğer cihazla bağlantıya güvenilemedi, bu yüzden oturum açma durduruldu.",
    "qrLogin.wrongServer":
        "Diğer cihaz {server} üzerinde oturum açmış, bu da burada seçtiğin sunucu değil.",
    "qrLogin.codeMismatch":
        "Sayı eşleşmedi, bu yüzden oturum açma durduruldu. Yalnızca diğer cihazda gösterilen sayı yazdığınla aynıysa devam et.",
    "qrLogin.untrustedApproval":
        "Yeni cihaz, hesabının oturum açma sağlayıcısına ait olmayan bir adreste onay istedi, bu yüzden reddedildi.",
    "qrLogin.enterNumber":
        "Diğer cihazında gösterilen sayıyı gir. Bu, yalnızca ikinizin bağlı olduğunu denetler.",
    "qrLogin.numberLabel": "Sayı",
    "qrLogin.confirm": "Devam Et",
    "qrLogin.waitingApproval":
        "Bitirmek için diğer cihazında oturum açmayı onayla.",
    "qrLogin.approvalCode": "Diğer cihazın bir kod isterse, bunu gir:",
    "qrLogin.waitingSecrets":
        "Onaylandı. Şifreleme anahtarlarını paylaşabilmesi için diğer cihaza dön.",
    "qrLogin.notVerified":
        "Oturum açtın, ama bu oturum şifreleme anahtarlarını alamadı. Eski şifreli mesajları okumak için Ayarlar'dan bu oturumu doğrula.",
    "qrLogin.linkConnecting": "Yeni cihaza bağlanılıyor...",
    "qrLogin.linkShowNumber": "Bu sayıyı yeni cihaza yaz",
    "qrLogin.linkDoneVerified": "Yeni cihaz oturum açtı ve doğrulandı.",
    "qrLogin.denied": "Oturum açma diğer cihazda reddedildi.",
    "qrLogin.expired": "QR kodunun süresi doldu. Lütfen tekrar dene.",
    "qrLogin.notALoginCode":
        "Bu, bu hesabın yeni bir cihazından gelen oturum açma kodu değil. Oturum açmak istediğin cihazda QR kodla oturum aç'ı aç.",
    "qrLogin.notSupportedHere":
        "Bu hesabın oturum açma sağlayıcısı QR kodla oturum açmayı desteklemiyor.",
    "qrLogin.signInButton": "QR kod ile oturum aç",
    "qrLogin.signInTitle": "QR kod ile oturum aç",
    "qrLogin.signInSteps":
        "Quark'ta zaten oturum açık bir cihazda Ayarlar, sonra Hesap, sonra Yeni cihaz oturum açmak için QR kod tara bölümünü aç ve bu kodu tara.",
    "qrLogin.codeAlt": "Oturum açık bir cihazdan taranacak QR kodu",
    "qrLogin.preparing": "Kod hazırlanıyor...",
    "qrLogin.matchCode":
        "Onay sayfası bu kodu gösterecek. Yalnızca eşleşiyorsa onayla.",
    "qrLogin.signingIn": "Oturum açılıyor...",
    "qrLogin.cancel": "İptal",
    "qrLogin.linkButton": "Yeni cihaz oturum açmak için QR kod tara",
    "qrLogin.linkTitle": "Yeni cihaz bağla",
    "qrLogin.linkIntro":
        "Yeni cihazda QR kodla oturum aç'ı seç, sonra gösterdiği kodu tara. Oturum açmayı hesabının oturum açma sayfasında onaylarsın ve iki cihaz sonra birbirine karşı doğrulanır.",
    "qrLogin.linkWarning":
        "Yalnızca şu anda elinde olan bir cihaz için devam et.",
    "qrLogin.linkApprove":
        "Oturum açmayı {host} üzerinde onayla. Oradaki kodun yeni cihazdakilerle eşleştiğini denetle ve yalnızca cihaz seninse onayla.",
    "qrLogin.linkApproveButton": "{host} üzerinde onayla",
    "qrLogin.linkWaiting": "Yeni cihazın oturum açması bekleniyor...",
    "qrLogin.linkDone":
        "Yeni cihaz oturum açtı. İki cihazda da yeni açılan pencerede doğrulamayı bitir.",
    "qrLogin.linkDoneUnverified":
        "Yeni cihaz oturum açtı. Doğrulama otomatik başlatılamadı; Ayarlar, sonra Oturumlar bölümünden doğrula.",
    "qrLogin.notADeviceCode":
        "Bu geçerli bir kod değil. Yeni cihazda gösterilen kodu yaz.",
    "qrLogin.loginSectionTitle": "Giriş",
    "qrLogin.loginSectionIntro":
        "Kullanıcı adı ve şifreni yazmadan bu cihazdan başka bir cihazda oturum aç.",
    "qrLogin.codeButton": "Yeni cihazdan bir kod gir",
    "qrLogin.codeTitle": "Kodla oturum aç",
    "qrLogin.codeIntro":
        "Yeni cihazda QR kodla oturum aç'ı seç. QR kodunun altında kısa bir kod gösterir; o kodu buraya yaz.",
    "qrLogin.codeLabel": "Yeni cihazda gösterilen kod",
    "qrLogin.codeContinue": "Devam Et",
    "qrLogin.orEnterCode":
        "Kamera yok mu? Oturum açık bir cihazda Ayarlar, sonra Hesap, sonra Giriş bölümünü aç, Yeni cihazdan bir kod gir'i seç ve aşağıdaki kodu yaz.",
    "qrLogin.notAShownCode":
        "Bu, oturum açık bir cihazdan gelen kod değil. Oturum açık cihazda Ayarlar, sonra Hesap, sonra Giriş bölümünü aç ve Yeni cihazın taraması için QR kod göster'i seç.",
    "qrLogin.showButton": "Yeni cihazın taraması için QR kod göster",
    "qrLogin.showTitle": "Yeni cihaz için bir kod göster",
    "qrLogin.showIntro":
        "Yeni cihazda QR kodla oturum aç'ı seç, sonra Oturum açık bir cihazdan kod tara'yı seç ve bu kodu tara.",
    "qrLogin.showCodeAlt": "Yeni cihazdan taranacak QR kodu",
    "qrLogin.showEnterNumber": "Yeni cihazın gösterdiği sayıyı yaz",
    "qrLogin.showRetry": "Yeni bir kod göster",
    "qrLogin.scanInstead": "Bunun yerine oturum açık bir cihazdan kod tara",
    "qrLogin.scanTitle": "Oturum açık bir cihazdan kod tara",
    "qrLogin.scanIntro":
        "Oturum açık bir cihazda Ayarlar, sonra Hesap, sonra Giriş bölümünü aç, Yeni cihazın taraması için QR kod göster'i seç ve burada tara.",
    "qrLogin.scanShowNumber":
        "Bu sayıyı oturum açık cihaza yaz, sonra orada oturum açmayı onayla.",
    "qrLogin.showInstead": "Bunun yerine kendi kodumu göster",
    "qrLogin.chooseIntro":
        "Aynı anda birden fazla yeni oturum açtı. Kurduğun oturumu seç.",
    "qrLogin.linkClose": "Kapat",
    "qrLogin.tokenNoRoom":
        "Önce en az bir odaya katıl. Oturum açma aktarıcısı bir odaya ihtiyaç duyar.",
    "qrLogin.tokenNoRelay":
        "Sunucunun oturum açmayı aktaracak bir arama sunucusu yok.",
    "qrLogin.tokenNotOffered":
        "Sunucun bu hesap için oturum açma kodu vermiyor.",
    "qrLogin.tokenPasswordWrong": "Bu şifre işe yaramadı. Tekrar dene.",
    "qrLogin.tokenScanShowNumber":
        "Bu sayıyı oturum açık cihaza yaz. Sonra şifreni isteyecek.",
    "qrLogin.tokenSectionIntro":
        "Yeni cihazın taraması için burada bir kod göster. Sonra o cihazın gösterdiği sayıyı yaz ve şifreni gir.",
    "qrLogin.copyCode": "Kodu kopyala",
    "qrLogin.copied": "Kopyalandı",
    "qrLogin.passwordIntro":
        "Yeni cihazın oturum açmasına izin vermek için şifreni gir.",
    "qrLogin.passwordLabel": "Şifre",
    "qrLogin.pasteToggle": "Tarayamıyor musun? Kodu yapıştır",
    "qrLogin.pasteLabel": "Diğer cihazından gelen kod",
    "qrLogin.showTextHint": "Veya bu kodu kopyala ve yeni cihaza yapıştır.",
    // src/lib/components/messages/MessageEmbed.svelte
    "messageEmbed.deleted": "Mesaj silindi",
    "messageEmbed.inRoom": "{room} odasında",
    "messageEmbed.jumpToMessage": "Bağlantılı mesaja git:",
    // src/lib/components/settings/RichPresenceSettings.svelte (Steam)
    "richPresence.steam": "Steam zengin durumu",
    "richPresence.steamHint":
        "Oynadığın Steam oyununu zengin durum bilgisiyle, ör. harita veya mod, göster. Bu, Steam'in yalnızca bu bilgisayarda dinleyen yerel hata ayıklama bağlantı noktasını açar. Etkili olması için Steam'in bir kez yeniden başlatılması gerekir.",
    "richPresence.steamConnected": "Steam'e bağlandı.",
    "richPresence.steamNeedsRestart":
        "Steam'in hata ayıklama bağlantı noktası henüz açık değil. Açmak için Steam'i yeniden başlat.",
    "richPresence.steamNotRunning":
        "Steam çalışmıyor. Başlat, Quark otomatik olarak bağlanacak.",
    "richPresence.restartSteam": "Steam'i yeniden başlat",
    "richPresence.restartSteamTitle": "Steam yeniden başlatılsın mı?",
    "richPresence.restartSteamBody":
        "Steam kapanıp yeniden başlayacak. Steam'den başlatılan oyunlar onunla birlikte kapanabilir.",
    "richPresence.restartSteamFailed": "Steam yeniden başlatılamadı: {error}",
    "richPresence.steamEnableFailed":
        "Steam'in hata ayıklama bağlantı noktası açılamadı: {error}",
    "richPresence.steamDisableFailed":
        "Steam'in hata ayıklama bağlantı noktası kapatılamadı: {error}",
    "richPresence.steamUacCancelled":
        "Windows yönetici izni istedi ve verilmedi, bu yüzden hiçbir şey değişmedi.",
    "richPresence.steamFailed": "Steam zengin durumu başarısız: {error}",
    "richPresence.viaSteam": "Steam",
    "meshConsent.titleJoining": "Bu arama seni doğrudan diğerlerine bağlar",
    "meshConsent.titleNewcomer":
        "Bu aramadaki birine yalnızca doğrudan ulaşılabiliyor",
    "meshConsent.noCallServer":
        "Ana sunucunun bir arama sunucusu yok, bu yüzden sesin, videon ve ekran paylaşımın doğrudan cihazından aramadaki her kişiye gider.",
    "meshConsent.someoneWithoutCallServer":
        "Bu aramadaki biri arama sunucusu olmayan bir ana sunucuda. Onu duyup görmek için cihazın onun cihazına doğrudan bağlanır.",
    "meshConsent.ipVisible":
        "Ana sunucunun bir aktarıcı (TURN) sunucusu yok, bu yüzden doğrudan bağlandığın herkes IP adresini görebilir, bu da yaklaşık olarak nerede olduğunu açığa çıkarabilir.",
    "meshConsent.relayed":
        'Bu, ana sunucunun aktarıcı sunucusu üzerinden gider, bu yüzden diğerleri IP adresini değil onun adresini görür. Aktarıcı birine ulaşamazsa ona doğrudan bağlanırsın, bu da ona IP adresini gösterir. Bunu önlemek için Ses ve Video ayarlarında "Eşten eşe aramalar için aktarıcı sunucu iste"yi aç.',
    "meshConsent.relayRequired":
        '"Eşten eşe aramalar için aktarıcı sunucu iste" açık, ama ana sunucunun bir aktarıcı (TURN) sunucusu yok, bu yüzden bu bağlanamaz. Doğrudan bağlanmak için Ses ve Video ayarlarında kapat.',
    "meshConsent.titleFileTransfer":
        "Bu dosya aktarımı seni doğrudan diğer kişiye bağlar",
    "meshConsent.fileTransferDirect":
        "Senin veya onların ana sunucusunda arama sunucusu yok, bu yüzden dosya doğrudan bir cihazdan diğerine gider.",
    "meshConsent.join": "Katıl",
    "meshConsent.connectDirectly": "Doğrudan bağlan",
    "meshConsent.joinWithoutThem": "Onlarsız katıl",
    "meshConsent.notNow": "Şimdi değil",
    "meshConsent.titlePluginPublish":
        "Bu aramaya {label} üzerinden katılsın mı?",
    "meshConsent.titlePluginReceive": "Bu aramadaki biri {label} kullanıyor",
    "meshConsent.pluginPublish":
        "Sesin, videon ve ekran paylaşımın {label} üzerinden gider, bu bir eklentinin eklediği bir arama taşıma yoludur. Yalnızca Quark'ında aynı eklenti olan kişiler seni duyup görebilir.",
    "meshConsent.pluginReceive":
        "Bu aramadaki biri sesini ve videosunu bir eklentinin eklediği {label} üzerinden gönderiyor. Onu duyup görmek için Quark da onu kullanır.",
    "meshConsent.pluginIpVisible":
        "{label} üzerinden ulaştığın kişiler IP adresini görebilir, bu da yaklaşık olarak nerede olduğunu açığa çıkarabilir.",
    "meshConsent.pluginIpHidden":
        "{label} IP adresini diğer uçtaki kişilere göstermez.",
    "meshConsent.pluginThirdParty":
        "Arama medyan ayrıca {thirdParty} üzerinden geçer.",
    "meshConsent.pluginJoinWithout": "Onsuz katıl",
    "meshConsent.usePlugin": "{label} kullan",
    "voiceCall.pluginTransportGone":
        "{label} durdu, bu yüzden yeniden katılana kadar bu aramadaki kimse seni duymaz veya görmez.",
    "voiceCall.pluginTransportFailed": "{label} bu arama için başlatılamadı.",
    "voiceCall.meshNeedsTurn":
        '"Eşten eşe aramalar için aktarıcı sunucu iste" açık, ama ana sunucunun bir aktarıcı (TURN) sunucusu yok. Katılmak için Ses ve Video ayarlarında kapat.',
    "voiceAudioSettings.meshRelayOnly":
        "Eşten eşe aramalar için aktarıcı sunucu iste",
    "voiceAudioSettings.meshRelayOnlyHint":
        "Eşten eşe aramalar ve dosya aktarımları, olduğunda ana sunucunun aktarıcı (TURN) sunucusu üzerinden gider, böylece kimse IP adresini görmez. Yoksa veya aktarıcı birine ulaşamazsa doğrudan bağlanırlar, bu da onu gösterir. Bu açıkken asla doğrudan bağlanmazlar: çalışan bir aktarıcı olmadan hiç bağlanmazlar.",
    "voiceCall.meshPeerUnreachable":
        "Bu aramadaki birine yalnızca doğrudan ulaşılabiliyor, ama aktarıcı sunucu gerekli ve ana sunucunun bir aktarıcı (TURN) sunucusu yok, bu yüzden onu duymayacaksın.",
    "meshConsent.usePublicStun": "Herkese açık bir STUN sunucusu kullan.",
    "meshConsent.usePublicStunHint":
        "Ana sunucunun ev yönlendiricileri üzerinden bağlantılara yardım eden bir sunucusu yok, bu yüzden çoğu doğrudan bağlantı biri olmadan başarısız olur. Cloudflare'in STUN sunucusu IP adresini öğrenir, ama arama hakkında hiçbir şey öğrenmez.",
    "voiceAudioSettings.meshPublicStun":
        "Herkese açık bir STUN sunucusu kullan",
    "voiceAudioSettings.meshPublicStunHint":
        "Yalnızca ana sunucun bir aktarıcı veya STUN sunucusu sunmadığında: eşten eşe aramalar, çoğu ev yönlendiricisinin ihtiyaç duyduğu genel adresin için Cloudflare'in STUN sunucusuna sorar. IP adresini görür, aramayı asla.",
    "settingsSearch.meshPublicStun": "Herkese açık bir STUN sunucusu kullan",
    "voiceCall.meshFailed":
        "{name} kişisine doğrudan bağlanılamadı. Ağı bunu engelliyor olabilir veya ana sunucusu ev yönlendiricileri üzerinden bir yol sunmuyor.",
    "voiceCall.meshFailedNoServers":
        '{name} kişisine doğrudan bağlanılamadı. Ana sunucun bir aktarıcı veya STUN sunucusu sunmuyor, bu yüzden ev yönlendiricileri üzerinden bağlantılar genellikle başarısız olur. Ses ve Video ayarlarında "Herkese açık bir STUN sunucusu kullan"ı açmak yardımcı olabilir.',
    "settingsSearch.meshRelayOnly":
        "Eşten eşe aramalar için aktarıcı sunucu iste",
    // src/lib/components/messages/EditHistoryDialog.svelte
    "editHistory.title": "Düzenleme geçmişi",
    "editHistory.open": "Düzenlemeleri görmek için tıkla",
    "editHistory.current": "Geçerli",
    "editHistory.original": "Özgün",
    "editHistory.loading": "Düzenleme geçmişi yükleniyor...",
    "editHistory.loadFailed": "Düzenleme geçmişi yüklenemedi",
    "editHistory.empty": "Bu mesaj için düzenleme geçmişi yok.",
    "editHistory.undecryptable": "Bu sürümün şifresi çözülemedi.",
    "editHistory.noText": "Bu sürümde metin yok.",
    "editHistory.originalNotLoaded": "Özgün mesaj yüklenmedi.",
    // src/lib/components/layout/NicknameSection.svelte
    "nicknameSection.title": "Takma ad",
    "nicknameSection.label": "Takma adın",
    "nicknameSection.hint":
        "Yalnızca bu odada görünen adın yerine gösterilir. Genel adını kullanmak için boş bırak.",
    "nicknameSection.spaceHint":
        "Bu alan ve içindeki her katılımlı oda ve alt alan için geçerlidir. Genel adını kullanmak için boş bırak.",
    "nicknameSection.save": "Kaydet",
    "nicknameSection.reset": "Sıfırla",
    "nicknameSection.saving": "Kaydediliyor...",
    "nicknameSection.saved": "Kaydedildi",
    "nicknameSection.saveFailed": "Takma adın kaydedilemedi.",
    "nicknameSection.notJoined": "Bu odada değilsin.",
    "nicknameSection.partialFailure":
        "{total} odanın {failed} tanesi güncellenemedi.",
    // src/lib/components/layout/RoomAuditLog.svelte
    "auditLog.intro":
        "Bu odanın üyelik, moderasyon ve ayarlarındaki değişiklikler, en yeni önce.",
    "auditLog.introSpace":
        "Bu alanın üyelik, moderasyon ve ayarlarındaki değişiklikler, en yeni önce.",
    "auditLog.filtersLabel": "Denetim günlüğünü süz",
    "auditLog.filter.all": "Tümü",
    "auditLog.filter.moderation": "Moderasyon",
    "auditLog.filter.members": "Üyeler",
    "auditLog.filter.settings": "Ayarlar",
    "auditLog.loading": "Geçmiş yükleniyor...",
    "auditLog.loadingMore": "Yükleniyor...",
    "auditLog.loadMore": "Daha fazla yükle",
    "auditLog.loadFailed": "Denetim günlüğü yüklenemedi.",
    "auditLog.retry": "Yeniden deneyin",
    "auditLog.empty": "Bu süzgeç için gösterilecek bir şey yok.",
    "auditLog.reason": "Sebep: {reason}",
    "auditLog.member.join": "{actor} odaya katıldı",
    "auditLog.member.leave": "{actor} odadan ayrıldı",
    "auditLog.member.kick": "{actor} {target} kullanıcısını attı",
    "auditLog.member.ban": "{actor} {target} kullanıcısını yasakladı",
    "auditLog.member.unban":
        "{actor} {target} kullanıcısının yasağını kaldırdı",
    "auditLog.member.invite": "{actor} {target} kullanıcısını davet etti",
    "auditLog.member.inviteRejected": "{actor} bir daveti reddetti",
    "auditLog.member.inviteRetracted": "{actor} {target} davetini geri çekti",
    "auditLog.member.knock": "{actor} katılmayı istedi",
    "auditLog.member.displayname":
        "{actor} görünen adını {value} olarak değiştirdi",
    "auditLog.member.displaynameChanged":
        "{actor} görünen adını {detail} dan {value} olarak değiştirdi",
    "auditLog.member.displaynameRemoved": "{actor} görünen adını kaldırdı",
    "auditLog.member.avatar": "{actor} avatarını değiştirdi",
    "auditLog.power.user":
        "{actor} {target} kullanıcısının güç seviyesini {detail} dan {value} olarak değiştirdi",
    "auditLog.power.defaults":
        "{actor} varsayılan veya işlem başına güç seviyelerini değiştirdi",
    "auditLog.acl": "{actor} sunucu erişim listesini değiştirdi",
    "auditLog.redaction": "{actor} bir mesajı kaldırdı",
    "auditLog.settings.name": "{actor} oda adını {value} olarak değiştirdi",
    "auditLog.settings.nameChanged":
        "{actor} oda adını {detail} dan {value} olarak değiştirdi",
    "auditLog.settings.nameRemoved": "{actor} oda adını kaldırdı",
    "auditLog.settings.topic": "{actor} konuyu değiştirdi",
    "auditLog.settings.avatar": "{actor} oda avatarını değiştirdi",
    "auditLog.settings.avatarRemoved": "{actor} oda avatarını kaldırdı",
    "auditLog.settings.joinRules":
        "{actor} katılma kuralını {value} olarak değiştirdi",
    "auditLog.settings.historyVisibility":
        "{actor} geçmiş görünürlüğünü {value} olarak değiştirdi",
    "auditLog.settings.guestAccess":
        "{actor} misafir erişimini {value} olarak değiştirdi",
    "auditLog.settings.encryption": "{actor} uçtan uca şifrelemeyi açtı",
    "auditLog.settings.pinned": "{actor} sabitlenmiş mesajları değiştirdi",
    "auditLog.settings.canonicalAlias":
        "{actor} ana adresi {value} olarak değiştirdi",
    "auditLog.settings.canonicalAliasRemoved": "{actor} ana adresi kaldırdı",
    "auditLog.settings.tombstone": "{actor} odayı {value} sürümüne yükseltti",
    "auditLog.settings.spaceChildAdded":
        "{actor} {target} kullanıcısını bu alana ekledi",
    "auditLog.settings.spaceChildRemoved":
        "{actor} {target} kullanıcısını bu alandan kaldırdı",
    "auditLog.settings.spaceParentAdded":
        "{actor} bu alanı {target} alanına ekledi",
    "auditLog.settings.spaceParentRemoved":
        "{actor} bu alanı {target} alanından kaldırdı",
    // invite blocking
    "inviteBlocking.blockAllInvites": "Tüm davetleri engelle",
    "inviteBlocking.blockAllInvitesHintServer":
        "Ana sunucun bunu zorunlu kılıyor: herkesten gelen davetler reddedilir.",
    "inviteBlocking.blockAllInvitesHintClient":
        "Ana sunucun bunu zorunlu kılmıyor, bu yüzden bu uygulama bekleyen davetleri gizler ve bildirimlerini atlar. Davetler yine sunucuya ulaşır.",
    "inviteBlocking.hiddenNote":
        "Davetler engellendi. {count} tanesi gizlendi.",
    "inviteBlocking.showingAnyway":
        "Davetler engellendi. Yine de gösteriliyor.",
    "inviteBlocking.showAnyway": "Yine de göster",
    "inviteBlocking.hide": "Gizle",
    "inviteBlocking.couldNotSave": "Davet ayarı değiştirilemedi. Tekrar dene.",
    "inviteBlocking.userNotAccepting": "{user} davet kabul etmiyor",
    // src/lib/components/layout/WidgetsPanel.svelte, WidgetFrame.svelte,
    // WidgetCapabilityDialog.svelte, AddWidgetDialog.svelte, /addwidget
    "widgets.panelTitle": "Widget'lar",
    "widgets.add": "Widget ekle",
    "widgets.empty": "Bu odada widget yok.",
    "widgets.liveGames": "Canlı oyunlar",
    "widgets.liveGamesCount":
        "{count, plural, one {# canlı oyun} other {# canlı oyun}}",
    "widgets.watchGame": "İzle",
    "widgets.openGame": "Aç",
    "widgets.gameActive": "{time} etkin",
    "widgets.gameStarted": "{time} başladı",
    "widgets.back": "Widget'lara dön",
    "widgets.resizePanel": "Widget'lar panelini boyutlandır",
    "widgets.close": "Widget'ları kapat",
    "widgets.openInBrowser": "Tarayıcıda aç",
    "widgets.remove": "Kaldır",
    "widgets.confirmRemove": "{name} bu odadan kaldırılsın mı?",
    "widgets.confirmRemoveButton": "Evet, kaldır",
    "widgets.removeFailed": "Widget kaldırılamadı",
    "widgets.fullscreen": "Tam ekran",
    "widgets.exitFullscreen": "Tam ekrandan çık",
    "widgets.popOut": "Bir pencerede aç",
    "widgets.pictureInPicture": "Resim içinde resim",
    "widgets.inOtherWindow": "Bu widget başka bir pencerede açık.",
    "widgets.bringBack": "Geri getir",
    "widgets.focusWindow": "Pencereye odaklan",
    "widgets.returnToPanel": "Panele dön",
    "widgets.windowBlocked":
        "Bu widget için pencere açılamadı. Açılır pencerelere izin ver ve tekrar dene.",
    "widgets.unsafeUrl":
        "Bu widget'ın adresine izin verilmiyor, bu yüzden yüklenmedi.",
    "widgets.unavailable": "Bu widget'ı açmak için tekrar oturum aç.",
    "widgets.modal.fallbackTitle": "Widget",
    "widgets.capabilities.title": "{widget} izin istiyor",
    "widgets.capabilities.remember": "Seçimimi hatırla",
    "widgets.capabilities.approve": "İzin ver",
    "widgets.capabilities.deny": "Reddet",
    "widgets.perm.sendMessages.title": "Senin adına mesaj gönder",
    "widgets.perm.sendMessages.description":
        "Bu odada senin adınla gönderi yap.",
    "widgets.perm.changeRoom.title": "Oda verilerini değiştir",
    "widgets.perm.changeRoom.description":
        "Ayarlar veya widget'ın kendi kayıtlı verisi gibi oda durumunu yaz. Odadaki herkes görebilir.",
    "widgets.perm.otherRooms.title": "Diğer odalarını gör",
    "widgets.perm.otherRooms.description":
        "Bu odanın dışındaki odalardan mesajları oku.",
    "widgets.perm.deviceMessages.title": "Özel cihaz mesajları gönder",
    "widgets.perm.deviceMessages.description":
        "Kişilerin cihazlarıyla doğrudan, odanın dışında mesajlaş.",
    "widgets.perm.readRoom.title": "Bu odayı gör",
    "widgets.perm.readRoom.description":
        "Bu odadaki mesajları, oda ayrıntılarını ve canlı güncellemeleri oku.",
    "widgets.perm.liveSessions.title": "Canlı oturumlar çalıştır",
    "widgets.perm.liveSessions.description":
        "Diğerleriyle, arama veya paylaşılan tahta gibi bir canlı oturumu sürdür.",
    "widgets.perm.liveConnection.title": "Aramalara ve canlı oturumlara katıl",
    "widgets.perm.liveConnection.description":
        "Aramalara katılmak veya olduğun odalarda canlı veri alışverişi yapmak için ana sunucunun arama sunucusuna senin adına eriş.",
    "widgets.perm.stayOpen.title": "Ekranda kal",
    "widgets.perm.stayOpen.description":
        "Başka odalar kullanırken çalışmaya devam et veya seni başka bir odaya götür.",
    "widgets.perm.files.title": "Dosya yükle ve indir",
    "widgets.perm.files.description":
        "Ana sunucunun dosya depolamasını kullan.",
    "widgets.perm.people.title": "Kişi ara",
    "widgets.perm.people.description":
        "Kullanıcıları ana sunucunun dizininde ara.",
    "widgets.perm.other.title": "Diğer izinler",
    "widgets.perm.other.description": "Başka hiçbir yere uymayan izinler.",
    "widgets.perm.details": "Ayrıntılar",
    "widgets.perm.sensitive": "Hassas",
    "widgets.capabilities.wantsTo": "{host} şunları istiyor:",
    "widgets.capabilities.approveSelected": "Seçilenlere izin ver",
    "widgets.consent.title": "{widget} açılsın mı?",
    "widgets.consent.addedBy": "{user} tarafından eklendi",
    "widgets.consent.shares":
        "Açmak kullanıcı kimliğini, görünen adını, avatarını ve bu odanın kimliğini {host} ile paylaşır. İzin verene kadar başka hiçbir şeyi okuyamaz veya değiştiremez.",
    "widgets.consent.open": "Widget'ı aç",
    "widgets.consent.once": "Yalnızca bu sefer",
    "widgets.consent.media": "Kamera, mikrofon ve ekran paylaşımına izin ver",
    "widgets.origin.title": "{widget} yüklensin mi?",
    "widgets.origin.from": "Bu widget şuradan yüklenir:",
    "widgets.origin.warning":
        "Yüklemek tarayıcını doğrudan {host} adresine bağlar. O site IP adresini ve tarayıcını görebilir, her şeyi gösterebilir ve Quark onu denetlemez.",
    "widgets.origin.sendsUserId":
        "Bu adres ayrıca Matrix kimliğini içerir, bu da {host} adresine gönderilir.",
    "widgets.origin.load": "Widget'ı yükle",
    "widgets.origin.cancel": "İptal",
    "widgets.origin.declined": "Bu widget yüklenmedi.",
    "widgets.origin.review": "Tekrar incele",
    "widgets.permissions.button": "İzinler",
    "widgets.permissions.title": "{widget} izinleri",
    "widgets.permissions.allowed": "İzin verildi",
    "widgets.permissions.denied": "Reddedildi",
    "widgets.permissions.none": "Henüz senden bir şey istenmedi.",
    "widgets.permissions.identity": "Matrix kimliğini doğrula",
    "widgets.permissions.reset": "İzinleri sıfırla",
    "widgets.permissions.resetDone":
        "İzinler sıfırlandı. Widget tekrar soracak.",
    "widgets.permissions.resetHint":
        "Widget'ı yeniden yükler ve bir dahaki bir şeye ihtiyaç duyduğunda tekrar sorar.",
    "widgets.permissions.media": "Kamera, mikrofon ve ekran paylaşımı",
    "widgets.permissions.mediaHint":
        "Bunu değiştirdiğinde widget yeniden yüklenir.",
    "widgets.openId.title": "{widget} seni doğrulamak istiyor",
    "widgets.openId.description":
        "{host} Matrix kullanıcı kimliğini doğrulamak istiyor. Ana sunucunla denetleyebileceği kısa ömürlü bir belirteç alır.",
    "widgets.addDialog.title": "Widget ekle",
    "widgets.addDialog.name": "İsim",
    "widgets.addDialog.url": "Widget URL'si",
    "widgets.addDialog.urlInvalid": "Bir http:// veya https:// adresi gir.",
    "widgets.addDialog.add": "Ekle",
    "widgets.addDialog.added": "Widget eklendi",
    "widgets.addDialog.failed": "Widget eklenemedi",
    "widgets.bundle.loadFailed": "Bu widget yüklenemedi.",
    "widgets.jitsi.loginFailed":
        "Jitsi sunucusuna oturum açılamadı. Katılmana izin vermek için Matrix kimliğine ihtiyacı var.",
    "widgets.bundle.storedInRoom": "Bu odada saklanan bir widget dosyası.",
    "widgets.bundle.added": "Widget bu odaya eklendi",
    "widgets.bundle.addFailed": "Bu dosya widget olarak eklenemedi.",
    "widgets.bundle.addAsWidget": "Widget olarak ekle",
    "widgets.bundle.upload": "HTML dosyası yükle",
    "widgets.bundle.helper":
        "Bu odada şifreli olarak saklanan ve Quark'tan yalıtılmış olarak çalıştırılan tek bir HTML dosyası.",
    "widgets.bundle.updateTo": "{version} sürümüne güncelle",
    "widgets.bundle.updating": "Güncelleniyor…",
    "widgets.bundle.updated": "Widget güncellendi",
    "widgets.bundle.updateFailed": "Bu widget güncellenemedi.",
    "widgets.bundle.upToDate": "Bu widget zaten güncel.",
    "widgets.bundle.notHtml": "Bir HTML dosyası seç (.html veya .htm).",
    "widgets.slash.noPermission": "Bu odaya widget ekleme iznin yok.",
    "widgets.slash.invalidUrl": "Bir http:// veya https:// widget adresi gir.",
    "widgets.cap.alwaysOnScreen": "Başka odalar kullanırken açık kal",
    "widgets.cap.screenshot": "Widget'ın ekran görüntüsünü al",
    "widgets.cap.navigate": "Quark'ı başka odalara taşı",
    "widgets.cap.requiresClient": "Bir Matrix istemcisi gerekli",
    "widgets.cap.userDirectory": "Kullanıcı dizininde ara",
    "widgets.cap.uploadFile": "Dosyaları yükle",
    "widgets.cap.downloadFile": "Dosyaları indir",
    "widgets.cap.timelineAll": "Her odanın mesajlarını oku",
    "widgets.cap.timelineRoom": "{roomName} odasının mesajlarını oku",
    "widgets.cap.sendState":
        "{stateKey} anahtarlı {eventType} oda durumu gönder",
    "widgets.cap.sendStateAny": "Herhangi bir {eventType} oda durumu gönder",
    "widgets.cap.receiveState":
        "{stateKey} anahtarlı {eventType} oda durumunu al",
    "widgets.cap.receiveStateAny": "Herhangi bir {eventType} oda durumunu al",
    "widgets.cap.sendStateEmpty":
        "Boş durum anahtarlı {eventType} oda durumu gönder",
    "widgets.cap.receiveStateEmpty":
        "Boş durum anahtarlı {eventType} oda durumunu al",
    "widgets.cap.sendEvent": "{eventType} olaylarını gönder",
    "widgets.cap.sendMessage": "{msgtype} mesajları gönder",
    "widgets.cap.receiveEvent": "{eventType} olaylarını al",
    "widgets.cap.receiveMessage": "{msgtype} mesajlarını al",
    "widgets.cap.sendEmptyMessage": "Boş msgtype ile mesaj gönder",
    "widgets.cap.receiveEmptyMessage": "Boş msgtype ile mesajları al",
    "widgets.cap.sendToDevice": "{eventType} cihaz mesajları gönder",
    "widgets.cap.receiveToDevice": "{eventType} cihaz mesajlarını al",
    "widgets.cap.unknown": "Bilinmeyen izin: {capability}",
    "widgets.cap.sendDelayed":
        "Daha sonra veya ayrıldığında teslim edilen olaylar gönder",
    "widgets.cap.updateDelayed":
        "Zamanlanmış olaylarını iptal et, geciktir veya gönder",
    "widgets.cap.sendSticky": "Bir süre güncel kalan olaylar gönder",
    "widgets.cap.receiveSticky": "Bir süre güncel kalan olayları al",
    "widgets.cap.rtcTransports": "Ana sunucunun arama sunucusunu ara",
    "widgets.cap.rtcLivekitGetToken":
        "Senin adına arama sunucusu erişim belirteçleri al",
    "widgets.cap.rtcLivekitDelegateDelayedLeave":
        "Bağlantın kesilirse aramadan ayrılmayı ana sunucunun ele almasına izin ver",
    "widgets.cap.sticker": "Bu odada çıkartma gönder",
    "widgets.cap.receiveAccountData":
        "Bu odanın {eventType} hesap verisini oku",
    "widgets.unsupportedCapabilities":
        "{widget} Quark'ın henüz desteklemediği özelliklere ihtiyaç duyuyor, bu yüzden çalışmayabilir: {features}",
    // Drag-and-drop sticker attachments
    "stickerAttachment.dropHintDesktop":
        "Yapıştırmak için bir mesaja bırak · Döndürmek için kaydır · Boyutlandırmak için Shift+Kaydır · İptal için Esc",
    "stickerAttachment.dropHintTouch": "Yapıştırmak için bir mesaja bırak",
    "stickerAttachment.pickerDragTip":
        "Göndermek için tıkla veya bir mesaja sürükle",
    "stickerAttachment.pickerDragTipTouch":
        "Göndermek için dokun veya basılı tutup bir mesaja sürükle",
    "stickerAttachment.stuckBy": "{name} tarafından yapıştırıldı",
    "stickerAttachment.remove": "Çıkartmayı kaldır",
    "stickerAttachment.hideOnMessage": "Çıkartmaları gizle",
    "stickerAttachment.hideSender": "{name} kişisinin tüm çıkartmalarını gizle",
    "stickerAttachment.senderHidden": "{name} kişisinin çıkartmaları gizli",
    "stickerAttachment.undo": "Geri al",
    "stickerAttachment.showCount":
        "{count, plural, one {# çıkartmayı göster} other {# çıkartmayı göster}}",
    "stickerAttachment.couldNotStick": "Çıkartma eklenemedi",
    "stickerAttachment.couldNotRemove": "Çıkartma kaldırılamadı",
    "stickerAttachment.stickerAlt": "Çıkartma: {name}",
    "stickerAttachment.attachedStickers": "Eklenen çıkartmalar",
    "stickerAttachment.move": "Taşı",
    "stickerAttachment.moveHintDesktop":
        "Yerleştirmek için bir mesaja tıkla · Döndürmek için kaydır · Boyutlandırmak için Shift+Kaydır · İptal için Esc",
    "stickerAttachment.moveHintTouch":
        "Yerleştirmek için bir mesaja dokun veya sürükle",
    "stickerAttachment.couldNotMove": "Çıkartma taşınamadı",
    // src/lib/components/ui/SoundPicker.svelte, messages/SoundMessageChip.svelte
    "common.sounds": "Sesler",
    "messageItem.replyPreviewSound": "🔊 {name}",
    "soundPicker.empty":
        "Henüz ses yok. Buraya göndermek için Ayarlar'dan birkaç tane ekle.",
    "soundPicker.preview": "{name} önizle",
    "soundPicker.send": "{name} gönder",
    "soundPicker.sendFailed": "Bu ses gönderilemedi.",
    "soundMessage.label": "Ses",
    "soundMessage.play": "{name} çal",
    "soundMessage.stop": "{name} durdur",
    "soundMessage.addToMine": "{name} sesini seslerime ekle",
    "soundMessage.alreadyMine": "Zaten seslerinde",
    "soundMessage.added": "{name} seslerine eklendi.",
    // Sub-space / subspace support
    "quickActions.createSubspace": "Alt alan oluştur",
    "quickActions.createSubspaceInNamedSpace":
        "{name} alanında alt alan oluştur",
    "quickActions.createRoomInNamedSpace": "{name} alanında oda oluştur",
    "quickActions.subspaceHint":
        "Odaları bu alan içinde daraltılabilir bir kategori olarak gruplar.",
    "quickActions.subspaceName": "Alt alan adı",
    "quickActions.mySubspace": "Alt Alanım",
    "spaceSidebar.createSubspace": "Alt Alan Oluştur",
    "roomList.createRoomInSubspace": "Alt alanda oda oluştur",
};

const catalogue: LocaleCatalogue = { messages, dateLocale: tr };

export default catalogue;
