// src/App.tsx (TAM İSKELET - FAZ 2 & 3)

import { useEffect, useState } from 'react';
import {
  useCurrentAccount,       // Giriş yapmış kullanıcıyı alır
  useSuiClient,             // Sui Testnet ile konuşur
  useSignAndExecuteTransactionBlock, // İşlem imzalar
} from '@mysten/dapp-kit';
import { useEnokiFlow } from '@mysten/enoki/react'; // Google Login akışını başlatır

// Servislerimiz
import { analyzeMood } from './aiService';
import { PACKAGE_ID } from './constants'; // Akif'ten ID gelince canlanacak

// CSS (Birazdan oluşturacağız)
import './App.css'; 

// TODO (AKİF'İ BEKLİYOR): Akif suiService.ts'i bitirince bu yorumu kaldıracağız
// import { 
//   getJournalObjectId, 
//   createJournalTransaction, 
//   addEntryAndEvolveTransaction 
// } from './suiService';

function App() {
  // --- 1. HOOK'LARI ÇAĞIR ---
  const account = useCurrentAccount();
  const suiClient = useSuiClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransactionBlock();
  const enokiFlow = useEnokiFlow();

  // --- 2. STATE'LERİ (DURUMLARI) TANIMLA ---
  const [journalId, setJournalId] = useState<string | null>(null); // Günlük objemizin ID'si
  const [journalData, setJournalData] = useState<any>(null);      // Günlük objemizin içeriği (level, xp, image_url)
  const [isLoading, setIsLoading] = useState(true);             // Sayfa yükleniyor mu?
  const [entryText, setEntryText] = useState("");               // Textarea'daki metin
  const [isSaving, setIsSaving] = useState(false);              // Kaydet/Oluştur butonu basıldı mı?

  // --- 3. useEffect (GİRİŞ YAPINCA VEYA ID DEĞİŞİNCE ÇALIŞIR) ---
  useEffect(() => {
    // Bu fonksiyon, kullanıcı giriş yaptığında (account) veya
    // bir günlük oluşturulduğunda (journalId state'i değiştiğinde) çalışır.
    const loadJournal = async () => {
      
      // 1. Kullanıcı yoksa veya Akif'in servisi hazır değilse bekle
      if (!account || !suiClient) {
        setIsLoading(false);
        setJournalData(null);
        setJournalId(null);
        return;
      }
      
      // TODO (AKİF'İ BEKLİYOR): Akif 'suiService' dosyasını bitirince aşağıdaki 2 satırı aç
      // if (typeof getJournalObjectId !== 'function') return; // Akif henüz hazır değil
      
      setIsLoading(true);
      
      try {
        // TODO (AKİF'İ BEKLİYOR): Bu satırı aç
        // const objectId = await getJournalObjectId(suiClient, account.address);
        
        // --- Simülasyon (Akif'i beklerken) ---
        // Akif gelince bu satırı sil ->
        const objectId: string | null = journalId; // State'teki ID'yi kullan
        // ------------------------------------

        if (objectId) {
          // Günlüğü bulduk!
          setJournalId(objectId); // (Zaten set edilmiş olabilir, ama garanti olsun)
          
          // Şimdi içindeki veriyi çekelim
          const response = await suiClient.getObject({
            id: objectId,
            options: { showContent: true, showOwner: true },
          });

          if (response.data?.content?.fields) {
            setJournalData(response.data.content.fields);
          }
        } else {
          // Günlük bulunamadı, state'leri temizle
          setJournalId(null);
          setJournalData(null);
        }
        
      } catch (error) {
        console.error("Günlük yüklenirken hata:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadJournal();
    // NOT: 'journalId'yi bağımlılıklara ekledik. Bu sayede 'createJournal' sonrası
    // state güncellenince bu fonksiyon tekrar çalışıp veriyi çekecek.
  }, [account, suiClient, journalId]); 

  // --- 4. BUTON FONKSİYONLARI (FAZ 3) ---

  // "Günlüğümü Oluştur" butonu
  const handleCreateJournal = async () => {
    if (!account || !PACKAGE_ID) {
      alert("Package ID (constants.ts) eksik. Akif'in deploy etmesi gerekiyor.");
      return;
    }
    
    // TODO (AKİF'İ BEKLİYOR): Akif 'suiService' dosyasını bitirince bu 2 satırı aç
    // if (typeof createJournalTransaction !== 'function') {
    //   alert("Akif'in 'suiService.ts' dosyasını bitirmesi bekleniyor.");
    //   return;
    // }

    setIsSaving(true);
    
    try {
      // TODO (AKİF'İ BEKLİYOR): Bu satırı aç
      // const txb = createJournalTransaction();
      
      // --- Simülasyon (Akif'i beklerken) ---
      alert("Akif'in 'createJournalTransaction' fonksiyonu henüz bağlanmadı!");
      throw new Error("suiService not ready");
      // ------------------------------------

      const result = await signAndExecute({ transactionBlock: txb }, { 
        onSuccess: (res) => {
          console.log("Günlük oluşturuldu!", res);
          
          // Başarılı! Şimdi yeni objeyi bulup ID'sini almamız lazım
          const newObjectId = res.effects?.created?.[0]?.reference?.objectId;
          
          if (newObjectId) {
            // State'i güncelle. 'useEffect' otomatik olarak tetiklenecek
            // ve yeni veriyi çekecek.
            setJournalId(newObjectId); 
          }
        },
        onError: (err) => {
          console.error("İşlem hatası:", err.message);
        }
      });
      
    } catch (error) {
      console.error("Günlük oluşturma hatası:", error);
    } finally {
      setIsSaving(false);
    }
  };

  // "Kaydet & Geliştir" butonu
  const handleSaveEntry = async () => {
    if (!account || !journalId || !entryText.trim() || !PACKAGE_ID) {
       alert("Bir hata var: ID, Metin veya PackageID eksik.");
      return;
    }

    // TODO (AKİF'İ BEKLİYOR): Akif 'suiService' dosyasını bitirince bu 2 satırı aç
    // if (typeof addEntryAndEvolveTransaction !== 'function') {
    //   alert("Akif'in 'suiService.ts' dosyasını bitirmesi bekleniyor.");
    //   return;
    // }
    
    setIsSaving(true);

    // 1. Adım: AI analizi yap
    const newMood = analyzeMood(entryText);
    console.log("Yeni Ruh Hali:", newMood);

    try {
      // TODO (AKİF'İ BEKLİYOR): Bu satırı aç
      // const txb = addEntryAndEvolveTransaction(journalId, newMood);
      
      // --- Simülasyon (Akif'i beklerken) ---
      alert("Akif'in 'addEntryAndEvolveTransaction' fonksiyonu henüz bağlanmadı!");
      throw new Error("suiService not ready");
      // ------------------------------------

      const result = await signAndExecute({ transactionBlock: txb }, { 
        onSuccess: (res) => {
          console.log("Günlük güncellendi!", res);
          
          // Başarılı! Güncellenmiş veriyi tekrar çekmemiz lazım
          // (Yeni level, xp, ve en önemlisi yeni image_url)
          suiClient.getObject({ id: journalId, options: { showContent: true } })
            .then(data => {
              if (data.data?.content?.fields) {
                setJournalData(data.data?.content?.fields);
              }
            });
            
          setEntryText(""); // Textarea'yı temizle
        },
        onError: (err) => {
          console.error("İşlem hatası:", err.message);
        }
      });
      
    } catch (error) {
      console.error("Günlük güncelleme hatası:", error);
    } finally {
      setIsSaving(false);
    }
  };

  // --- 5. ARAYÜZÜ ÇİZ (RENDER) ---
  
  // Durum 1: Yükleniyor
  if (isLoading) {
    return <div className="container"><h1>Ruh günlüğün yükleniyor...</h1></div>;
  }

  // Durum 2: Kullanıcı giriş yapmamış
  if (!account) {
    return (
      <div className="container center-screen">
        <h1>Evolving Soul'a Hoş Geldin</h1>
        <p>Gelişen ruh günlüğüne başlamak için giriş yap.</p>
        <button 
          onClick={() => enokiFlow.createAccount()}
          className="btn-primary"
        >
          Google ile Giriş Yap / Kayıt Ol
        </button>
      </div>
    );
  }
  
  // Durum 3: Giriş yapmış ama günlüğü yok
  if (account && !journalId) {
    return (
      <div className="container center-screen">
        <h1>Hoş Geldin, Gezgin!</h1>
        <p>Sui üzerindeki "Evolving Soul" pasaportunu (Dinamik NFT) oluşturmaya hazırsın.</p>
        <button 
          onClick={handleCreateJournal} 
          disabled={isSaving}
          className="btn-primary"
        >
          {isSaving ? "Oluşturuluyor..." : "İlk Günlüğümü Oluştur"}
        </button>
      </div>
    );
  }

  // Durum 4: Giriş yapmış, günlüğü var
  if (account && journalId && journalData) {
    return (
      <div className="container">
        <h1>Ruh Günlüğün</h1>
        <div className="profile-card">
          <img 
            src={journalData.image_url} 
            alt="Ruh PFP'niz" 
            className="pfp-image"
          />
          <div className="stats">
            <h2>Level: {journalData.level} (XP: {journalData.xp} / {journalData.xp_to_next_level})</h2>
            <h3>Güncel Ruh Hali: {journalData.current_mood}</h3>
            <h3>Streak (Seri): {journalData.current_streak} gün</h3>
          </div>
        </div>
        
        <div className="entry-box">
          <h2>Günün nasıl geçti? (Level atlamak için yaz)</h2>
          <textarea
            value={entryText}
            onChange={(e) => setEntryText(e.target.value)}
            placeholder="Bugün nasıl hissediyorsun?"
            disabled={isSaving}
          />
          <button 
            onClick={handleSaveEntry} 
            disabled={isSaving || !entryText.trim()}
            className="btn-primary"
          >
            {isSaving ? "Kaydediliyor..." : "Kaydet & Geliştir"}
          </button>
        </div>
      </div>
    );
  }

  // Varsayılan (hiçbir koşul eşleşmezse)
  return <div className="container"><h1>Bir hata oluştu. Lütfen sayfayı yenileyin.</h1></div>;
}

export default App;