# Enpani Classification — inspected source file

Source: `Enpani Classification - Main Table.csv`

Rows: 3,908
Columns: 19

## Important finding

The CSV is richer than the earlier handoff assumed. It contains **two existing classification systems plus supporting metadata**, so the website must not flatten or overwrite them.

### Primary classification currently used per audio
- `Main Category`
- `Subcategory`

Observed:
- 31 distinct Main Category values
- 329 distinct Subcategory values

### Existing secondary/legacy classification
- `Main Group`
- `Sub Group`

Observed:
- 68 distinct Main Group values
- 228 distinct Sub Group values

These fields should be preserved in the data model. Do not assume they are interchangeable with the public Main Category/Subcategory hierarchy. They may be useful for migration, search, filtering, or future navigation.

### Other useful metadata already present
- Title
- Translated
- Question
- Tags
- Comments
- Volunteer Name
- Checked by

### Spreadsheet helper/configuration area
The CSV also contains columns corresponding to helper/configuration data near the right side of the sheet, including:
- `Main Categories`
- a numeric ordering column
- `Main Group Heading`
- `Subgroup1`

These should **not** be interpreted as per-audio fields. They are configuration/helper lists from the spreadsheet.

## Current primary Main Categories

- Acharyas
- Azhwars
- Bhagawan
- Bharath
- Core Concepts
- Dharma Q & A
- Dharmic Guidance
- Dharmic Living
- Divya Desams
- Festivals
- Getting Started
- Good Practices
- Guru Sishya Tradition
- Kainkaryam/Service
- Our Duties
- Personal Excellence
- Sacred Practices
- Sanatana Dharma
- Scriptures
- Special messages
- Special Messages
- Spiritality Made Simple
- Spiritual Growth
- Temple & Devotion
- The Path of Devotion
- Treasures of Wisdom
- Understanding Dharma
- Utsavams
- Vedic Wisdom & Sciences
- Why? Why? Why?
- Yatra

## Examples of primary Subcategories

- ***Protecting Dharma
- A call to Action
- A Different Lens
- A New Perspective
- A word of caution
- A word of Caution
- Acharya Sambhandham
- Across the Yugas
- Adhyayana
- Adhyayana Utsavam
- Adiperukku
- Agamas
- Akshaya Tritiyai
- Analaogies
- Analogies
- Andal
- Announcements
- Antharyami
- Appeal
- Archavatara
- Art & Culture
- Astrology & Dharma
- Astronomy
- Atma
- Atma & Afterlife
- Atma Gnanam
- Avani Avittam
- Awareness
- Badri Yatra
- Basic Concepts
- Bath
- Beliefs & Practices
- Beyond Our World
- Bhagavad Kainnkaryam
- Bhagavata Kainkaryam
- Bhagawan & His Bhakta
- Bhagawan Knows Best
- Bhaktas
- Bhakti
- Bhakti Bhaavam
- Calendar
- Can I attain Moksha?
- Celebrations & Observences
- Challenges in Bhakti
- Character Building
- Charity & Giving
- Children
- Clarifications
- Communication Skills
- Compassion
- Constitution
- Contemporary Issues
- Culture & Traditions
- Current Affairs
- Customs
- Daily Life
- Decision Making
- Deepavali
- Detachment
- Dharma
- Dharma & Society
- Dharma in the Digital Age
- Dharma Never Fails
- Different Views
- Divine Mysteries
- Divine Paradoxes
- Divine Protection
- Divyaprabandham
- Divyaprabhandham
- Dos and Donts
- Dress & Symbols
- Duties towards Family
- Duties towards Society
- Education in ancient Bharath
- Emotional Well-being
- English discourses
- Enpani
- Equality & Inclusiveness
- Eternal Answers
- Everyday Life
- Expectation vs Reality
- Experience Bhakti
- Facts
- Facts & Clarification
- Facts & Clarifications
- Family & Relationships
- Family Challenges
- Fine Distinctions
- Fitness
- Focus Matters
- Focus on the Good
- Food
- Food & Spirituality
- Food for Thought
- From Swami's Heart
- Gita for Daily Life
- Gita For Daily Life
- Gita for daily life
- God
- God & Bhakti
- God's Ways
- God's ways
- Goseva & Compassion
- Guru Lakshana
- Guru Mahimai
- Health & Sprituality
- Hidden Connections
- Hidden Gems
- Home Maker, Life Maker
- Human body
- Human Body & Creation
- Human body & creation
- Human Nature
- Humility &  =Ego
- Humility & Ego
- Indian Knowledge System
- Interpersonal Relationships
- Ithihasa Puranas
- Ithihasa Puranas Q & A
- Jataka

## Secondary Main Groups

- 'Gita'
- Acharya
- Acharyas
- Aradhana
- Astrolgy
- Atma
- Awareness
- Azhwar
- Azhwars
- Azhwars & Acharyas
- Azhwars Acharyas
- Bhagawan
- Bhagawsn
- Bhaktas
- Bhakti
- Bharatham
- Boolokavasi
- Clarification
- Comparison
- Daily good practices
- Devatas
- Divyadesams
- En Pani
- Faq
- FAQ
- Festivals
- Funtions
- General
- Genreal
- Gita
- Goddess
- Good practices
- Good pratices
- Guidance
- Identity
- Ithihasa
- Karma
- Knowledge
- Kshetram
- Languages
- Learnings
- Lifestyle
- Lokam
- Mahabharatam
- Nakshatras
- Nature
- Pasurams
- Puranas
- Ramayana
- Religion
- Rishis
- Rituals
- Rivers
- Sanatana Dharama
- Sanatana Dharma
- Sanatana dharma
- Santana Dharma
- Saranagati
- Sastras
- Self improvement
- Spiritual Lifestyle
- Spritual Lifestyle
- Srivaishnava bhasha
- Temples
- Tradition
- Vedas
- Yatra
- Yugas

## Secondary Sub Groups — examples

- Acharya
- Acharyas
- Actions
- Adhrushtam
- Adi
- Adiyaen
- Advice (Gita)
- Advices
- Advises
- Affection
- Age
- Agriculture
- Animals
- Anmigam
- Anniversary
- Antaryami
- Anubhavam
- Approach
- Aradhanam
- Argument
- Atma
- Attitude
- Avani Avittam
- Avatarams
- Awareness
- Ayurvedam
- Azhwars
- Bakthi
- Bhagavathan
- Bhaktas
- Bhakthi
- Bhakti
- Body
- Brahmam
- Children
- Chintana
- Company
- Culture
- Current events
- current events
- Current Events
- Dasan
- Dattatreya Jayanti
- Debate
- Decision_making
- Deepam
- Deepavali
- Dependancy
- Dhanam
- Dharma
- Discipline
- Divisions
- Divyadesams
- Dwapara
- Education
- Effort
- Elders
- Family values
- Fan
- Faq
- Festivals
- Food
- Food, cooking
- Freedom
- General
- Gita
- Glory
- God
- Goddess
- Godhanam
- Good practices
- Grantham
- Greatness
- Guilty
- Gunas
- Guru
- Hanuman
- Happiness
- Health
- Himsa
- History
- Holy place
- Homam
- Horoscope
- Human
- Identifying Bad
- Ignorance
- Implementation
- India
- Ithihasa
- Ithihasam
- Ithihasas
- Janma
- Jeevatma
- Kainkaryam
- Karma
- Karma, Saranagati
- Karmam
- Karmas
- Karthigai

## Important data-quality observations

1. There are both `Festivals` and `Special messages` / `Special Messages`, so the importer should preserve source values rather than silently normalize them.
2. There are spelling variations such as `Spiritality Made Simple`; do not silently correct source data.
3. Tamil and other Unicode titles must be preserved exactly.
4. Some rows have blank metadata fields.
5. There are duplicate-looking/near-duplicate concepts across classification systems. Keep them separate.
6. The row number/`Unnamed: 0` is not necessarily a stable public ID; create a stable application ID while retaining the source row/reference.
7. The current file contains 3,908 rows, not merely 3,000. Design for 5,000+ and future growth.

## Website recommendation

For the first production version:
- Use **Main Category → Subcategory** as the principal public browsing taxonomy, because those are the clearly named per-audio classification fields.
- Preserve **Main Group → Sub Group** as secondary metadata until the owner confirms whether it should be exposed publicly.
- Preserve Question, Tags, Translated, Comments, Volunteer Name and Checked by in the internal/imported data model where appropriate, but only expose fields intended for public users.
- Add separate editorial `Collection Name` and `Collection Part` fields. Collections are curated journeys and are not the same thing as taxonomy.

Do not hard-code this list into UI components. Load it from the data/configuration layer.
