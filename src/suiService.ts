// src/suiService.ts

// Gerekli Sui kütüphanelerini import ediyoruz
import { TransactionBlock } from '@mysten/sui.js/transactions';
import { SuiClient } from '@mysten/sui.js/client';
import { SUI_CLOCK_OBJECT_ID } from '@mysten/sui.js/utils';

// Az önce oluşturduğumuz constants dosyasından ID'leri import ediyoruz
import { PACKAGE_ID, JOURNAL_OBJECT_TYPE } from './constants';

/**
 * 1. KULLANICININ GÜNLÜĞÜ VAR MI? (OKUMA FONKSİYONU)
 *
 * Verilen 'owner' adresinin bir Journal objesi olup olmadığını kontrol eder.
 * Varsa Obje ID'sini (string olarak), yoksa null döner.
 * Bu fonksiyon, zincire yazma işlemi YAPMAZ, sadece okur.
 */
export async function getJournalObjectId(
  client: SuiClient, // Sui ağıyla konuşmak için istemci
  owner: string      // Kullanıcının Sui adresi (örn: Enoki'den gelen adres)
): Promise<string | null> {
  console.log('Kullanıcının günlüğü aranıyor:', owner); // Hata ayıklama için log

  try {
    // client.getOwnedObjects fonksiyonunu çağırıyoruz.
    const objects = await client.getOwnedObjects({
      owner: owner,
      // Sadece bizim kontratımızın ürettiği Journal objelerini filtrele
      filter: { StructType: JOURNAL_OBJECT_TYPE },
      // Çok fazla veri çekmeyelim, sadece ID ve tip yeterli
      options: { showType: true, showOwner: true },
      limit: 1 // Zaten sadece 1 tane olmalı, ilkini bul yeter
    });

    console.log('Bulunan objeler:', objects); // Hata ayıklama için log

    // Eğer 'data' dizisi boş değilse ve ilk elemanın 'data'sı varsa
    if (objects.data.length > 0 && objects.data[0].data) {
      console.log('Günlük bulundu! ID:', objects.data[0].data.objectId);
      return objects.data[0].data.objectId; // Obje ID'sini döndür
    } else {
      console.log('Kullanıcının günlüğü bulunamadı.');
      return null; // Obje bulunamadıysa null döndür
    }
  } catch (error) {
    console.error('getJournalObjectId hatası:', error); // Hata olursa konsola yaz
    return null; // Hata durumunda da null dön
  }
}

/**
 * 2. YENİ GÜNLÜK OLUŞTUR (YAZMA İŞLEMİ HAZIRLAYICI)
 *
 * Move kontratındaki 'create_journal' fonksiyonunu çağırmak için
 * gerekli olan TransactionBlock'u oluşturur ve döndürür.
 * Bu fonksiyon işlemi İMZALAMAZ, sadece hazırlar.
 */
export function createJournalTransaction(): TransactionBlock {
  // Yeni bir işlem bloğu başlat
  const txb = new TransactionBlock();

  // Move fonksiyonunu çağıracağımızı belirtiyoruz
  txb.moveCall({
    target: `${PACKAGE_ID}::journal::create_journal`, // Hangi fonksiyon? -> package_id::modül_adı::fonksiyon_adı
    arguments: [
      txb.pure("neutral"), // Fonksiyonun ilk argümanı: initial_mood (String)
      txb.object(SUI_CLOCK_OBJECT_ID) // Fonksiyonun ikinci argümanı: clock (&Clock)
    ],
    // typeArguments: [] // Bu fonksiyon generic tip almadığı için boş
  });

  // Hazırlanan işlem bloğunu döndür
  return txb;
}

/**
 * 3. GÜNLÜĞÜ GÜNCELLE/EVOLVE ET (YAZMA İŞLEMİ HAZIRLAYICI)
 *
 * Move kontratındaki 'add_entry_and_evolve' fonksiyonunu çağırmak için
 * gerekli olan TransactionBlock'u oluşturur ve döndürür.
 * Bu fonksiyon işlemi İMZALAMAZ, sadece hazırlar.
 */
export function addEntryAndEvolveTransaction(
  journalId: string, // Hangi Journal objesini güncelleyeceğiz?
  newMood: string    // AI'dan gelen yeni ruh hali (String)
): TransactionBlock {
  // Yeni bir işlem bloğu başlat
  const txb = new TransactionBlock();

  // Move fonksiyonunu çağıracağımızı belirtiyoruz
  txb.moveCall({
    target: `${PACKAGE_ID}::journal::add_entry_and_evolve`, // Hangi fonksiyon?
    arguments: [
      txb.object(journalId),        // Fonksiyonun ilk argümanı: journal (&mut Journal)
      txb.pure(newMood),          // Fonksiyonun ikinci argümanı: new_mood (String)
      txb.object(SUI_CLOCK_OBJECT_ID) // Fonksiyonun üçüncü argümanı: clock (&Clock)
    ],
    // typeArguments: [] // Generic tip yok
  });

  // Hazırlanan işlem bloğunu döndür
  return txb;
}