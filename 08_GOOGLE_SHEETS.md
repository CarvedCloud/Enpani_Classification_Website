# Google Sheets Integration

The inspected CSV is the authoritative snapshot for the current data semantics.

Known working-sheet context:
- Main Table: Main Category was D and Subcategory was E in the working setup.
- Group Heading contains category/helper lists.
- The exact sheet layout may evolve.

Implement a configurable mapping layer rather than embedding column letters in components.

Preserve:
Title, Translated, Main Category, Subcategory, Main Group, Sub Group, Question, Tags, Comments, Volunteer Name, Checked by.

Google credentials must be server-only.
Use environment variables.
Provide `.env.example`.
Cache/revalidate reads.
Gracefully handle source failures.
