# Onboarding Tenants, Niches and Keywords

See the Niche Creation Framework in `CLAUDE.md` for the full niche checklist.

## Onboarding a Tenant

A tenant is configured via a folder under `config/tenants/<tenant-name>/`. The seed worker reads this structure on startup. When onboarding a new tenant, create the following files and folders (remove items marked *optional* if not needed):

```
config/tenants/<tenant-name>/
  tenant.json                          # required — { "title": "My Tenant" }
  schedules.json                       # optional — array of schedule definitions
  styles/                              # optional — visual styles per channel
    <channel>/
      <style-name>.json
  niches/
    <niche-name>/
      <niche-name>.json                # required — niche config (title, keywords, prompts, etc.)
      prompts/                         # optional — prompt text files referenced from niche JSON
        persona.txt
        ...
      credentials/                     # required — channel credentials per niche (gitignored)
        wordpress.json                 #   { "channel": "wordpress", "site_url": "", "username": "", "app_password": "" }
        pinterest.json                 #   { "channel": "pinterest", "app_id": "", "app_secret": "" }
        wp-app-password.txt            #   optional secret file — overrides app_password in JSON
      seed-images/                     # optional — seed images uploaded to blob storage
        <keyword>/
          img1.png
```

**Credentials are gitignored** (`**/credentials/` and `**/wp-app-password.txt` in `.gitignore`). Populate them locally or via CI secrets.

## Onboarding a Niche and Keywords
The Niche API can be used to add a net new Niche or to add a keyword to a niche

Once it has been onboarded then a folder with the UUID must be made in the blob storage and images to be used uploaded there.

When making a publication to a channel, this structure is expected to be in place for a given keyword. If UUID changes then a renaming of folders in blob storage must occur. The keyword_name2.txt file just keeps the human-readable keyword name to aid in cases where UUID changes and a mapping needs to be reestablished.

```
images/
  keywords/
    keyword_uuid_1/
      keyword_name1.txt
      img1.png
      img2.png
    keyword_uuid_2/
      keyword_name2.txt
      img1.png
      img2.png
      img3.png
```

## Keyword fields

**Keyword `intent` and `amazon_monetization_angle` are only supported in the WP-Uploader workflow.** These fields are appended to the LLM user message and the WordPress channel prompt contains rules to adapt content structure accordingly.
The Pin-Maker workflow and Pinterest prompts do not use these fields — Pinterest pins are short-form content where intent-based adaptation is not applicable.
