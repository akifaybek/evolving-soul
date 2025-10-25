module diary::journal {
    use sui::object::{UID, ID};
    use sui::tx_context::{TxContext};
    use sui::transfer; // Bu sefer kullanmasak da kalsın, uyarıyı görmezden geliriz
    use sui::event;
    use std::string::{Self, String};
    use sui::clock::{Clock, timestamp_ms};
    use sui::object;

    const E_NOT_OWNER: u64 = 0;
    const ONE_DAY_MS: u64 = 86_400_000; 
    const TWO_DAYS_MS: u64 = 172_800_000;
    const XP_PER_LEVEL: u64 = 5;

    public struct Journal has key, store {
        id: UID,
        owner: address,
        current_mood: String,
        xp: u64,
        level: u64,
        current_streak: u64,
        last_entry_timestamp: u64,
        image_url: String, 
    }

    public struct JournalCreated has copy, drop {
        object_id: ID,
        owner: address,
    }

    public struct JournalEvolved has copy, drop {
        object_id: ID,
        new_mood: String,
        new_level: u64,
        new_streak: u64,
        new_image_url: String,
    }
    
    fun level_1_url(): String { string::utf8(b"https://i.imgur.com/g0R0x0Q.png") }
    fun level_2_url(): String { string::utf8(b"https://i.imgur.com/h5F1S1g.png") }
    fun level_3_url(): String { string::utf8(b"https://i.imgur.com/N8J1hSg.png") }
    fun level_4_url(): String { string::utf8(b"https://i.imgur.com/T0b4b0k.png") }

    public fun create_journal(
        initial_mood: String,
        clock: &Clock,
        ctx: &mut TxContext
    ): Journal { 
        let sender = ctx.sender();
        let journal = Journal {
            id: object::new(ctx),
            owner: sender,
            current_mood: initial_mood,
            xp: 0,
            level: 1,
            current_streak: 0,
            last_entry_timestamp: timestamp_ms(clock),
            image_url: level_1_url(),
        };
        
        event::emit(JournalCreated {
            object_id: object::id(&journal),
            owner: sender,
        });
        journal // Objeyi döndür
    }

    public fun add_entry_and_evolve(
        journal: &mut Journal,
        new_mood: String,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        assert!(journal.owner == ctx.sender(), E_NOT_OWNER);

        let current_time = timestamp_ms(clock);
        let time_passed = current_time - journal.last_entry_timestamp;

        if (time_passed < TWO_DAYS_MS && time_passed >= ONE_DAY_MS) {
            journal.current_streak = journal.current_streak + 1;
        } else if (time_passed >= TWO_DAYS_MS) {
            journal.current_streak = 1;
        }; // Noktalı virgül önemli

        journal.xp = journal.xp + 1;
        
        if (journal.xp % XP_PER_LEVEL == 0) {
            journal.level = journal.level + 1;

            if (journal.level == 2) {
                journal.image_url = level_2_url();
            } else if (journal.level == 3) {
                journal.image_url = level_3_url();
            } else if (journal.level == 4) {
                journal.image_url = level_4_url();
            }; 
        }; // Noktalı virgül önemli
        
        journal.current_mood = new_mood;
        journal.last_entry_timestamp = current_time;

        event::emit(JournalEvolved {
            object_id: object::id(journal),
            new_mood: journal.current_mood,
            new_level: journal.level,
            new_streak: journal.current_streak,
            new_image_url: journal.image_url,
        });
    }
}