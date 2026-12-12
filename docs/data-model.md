# Data Model

## Entity Relationship Diagram

```mermaid
erDiagram
  tenants       ||--o{  tenants_users : "has"
  users         ||--|{  tenants_users : belongs_to
  users         ||--o{  users_identity_providers: integrates_with
  users         ||--o{  user_sessions: authenticates_via
  tenants       ||--o{  tenants_identity_providers : integrates_with
  tenants       ||--o{  reports  : receives
  tenants       ||--o{  schedules: works_based_on
  tenants       ||--o{  integration_profiles : configures
  tenants       ||--o{  visual_styles: customizes
  tenants       ||--o{  channel_credentials: authenticates_with
  niches        ||--o{  integration_profiles : targeted_by
  niches        ||--|{  keywords : defines
  keywords      ||--o{  contents : produces
  contents      ||--o{  renders: styles_into
  channels      ||--o{  tenants_channels: available_to
  channels      ||--o{  integration_profiles: configured_in
  channels      ||--o{  publications: distributes
  channels      ||--o{  visual_styles: renders_with
  channels      ||--o{  channel_credentials: secured_by
  niches        ||--o{  channel_credentials: authenticates_with
  renders       ||--o{  publications: published_in
  contents      ||--o{  publications: published_in
  publications  ||--o{  promotions: promoted_via
  publications  ||--o{  publication_metrics: performs
  integration_profiles ||--o{ schedules: triggers

  tenants {
    uuid id pk
    uuid external_id
    text title
    timestamp created_at
    uuid  created_by
    timestamp updated_at
    uuid  updated_by
    %% Unique constraint: (external_id)
  }

  users {
    uuid id pk
    uuid external_id
    boolean is_active
    text email
    timestamp created_at
    uuid  created_by
    timestamp updated_at
    uuid  updated_by
    %% Unique constraints: (external_id), (email)
  }

  channels {
    uuid id pk
    uuid external_id
    text  identifier
    timestamp created_at
    uuid  created_by
    timestamp updated_at
    uuid  updated_by
    %% Unique constraints: (external_id), (identifier)
  }

  %% The section below are junction tables
  tenants_users {
    uuid  tenant_id fk
    uuid  user_id fk
    string  role
    timestamp created_at
    uuid  created_by
    timestamp updated_at
    uuid  updated_by
    %% This Juction table needs a unique constraint of (tenant_id, user_id)
  }

  users_identity_providers {
    uuid user_id  fk
    uuid identity_provider_user_id
    text identity_provider
    timestamp created_at
    %% This Juction table needs a unique constraint of (identity_provider_user_id, user_id)
  }

  tenants_identity_providers {
    uuid tenant_id  fk
    uuid identity_provider_tenant_id
    text identity_provider
    timestamp created_at
    %% This Juction table needs a unique constraint of (identity_provider_tenant_id, user_id)
  }

  tenants_channels {
    uuid tenant_id  fk
    uuid  channel_id
    timestamp created_at
    uuid  created_by
    timestamp updated_at
    uuid  updated_by
    %% This Juction table needs a unique constraint of (tenant_id, channel_id)
  }
  %% This is the end of the junction tables sections

  reports {
    uuid id  pk
    uuid external_id
    uuid tenant_id fk
    jsonb content
    text[] recipients
    timestamp created_at
    %% Unique constraint: (external_id)
  }

  integration_profiles {
    uuid id pk
    uuid external_id
    uuid tenant_id fk
    uuid niche_id fk
    uuid channel_id fk
    boolean is_active
    timestamp created_at
    uuid  created_by
    timestamp updated_at
    uuid  updated_by
    %% Unique constraints: (external_id), (tenant_id, niche_id, channel_id)
  }

  niches {
    uuid id pk
    uuid external_id
    uuid tenant_id fk
    text title
    text brand_name
    text brand_website
    text brand_watermark
    text persona_name
    text persona_prompt
    text audience_prompt
    jsonb channel_prompts
    boolean product
    text amazon_tag
    boolean is_active
    timestamp created_at
    uuid  created_by
    timestamp updated_at
    uuid  updated_by
    %% Unique constraints: (external_id), (tenant_id, title)
  }

  keywords {
    uuid id pk
    uuid external_id
    uuid tenant_id fk
    uuid  niche_id  fk
    text  term
    text  intent
    text  amazon_monetization_angle
    text  blog_url
    boolean is_active
    timestamp created_at
    uuid  created_by
    timestamp updated_at
    uuid  updated_by
    %% Unique constraints: (external_id), (niche_id, term)
  }

  contents {
    uuid id pk
    uuid external_id
    uuid tenant_id fk
    uuid  niche_id  fk
    uuid  keyword_id  fk
    text  title
    text  description
    timestamp created_at
    %% Unique constraint: (external_id)
    %% niche_id and keyword_id used to denormalize data and aid in faster queries without joins
  }

  renders {
    uuid id pk
    uuid external_id
    uuid tenant_id fk
    uuid  content_id fk
    uuid  niche_id  fk
    uuid  keyword_id  fk
    text  input_image_uri
    text  output_image_uri
    text  style_name
    text  status
    timestamp created_at
    %% Unique constraint: (external_id)
    %% niche_id and keyword_id used to denormalize data and aid in faster queries without joins
    %% input_image_uri and output_image_uri are blob storage URIs
    %% Status is an ENUM
  }

  publications {
    uuid id pk
    uuid external_id
    uuid tenant_id fk
    uuid  render_id fk
    uuid  channel_id  fk
    uuid  content_id  fk
    text  post_id
    text  status
    timestamp created_at
    %% Unique constraint: (external_id)
    %% post_id is the ID from channel after posting
    %% Status is an ENUM
  }

  promotions {
    uuid id pk
    uuid external_id
    uuid tenant_id fk
    uuid  publication_id  fk
    uuid  channel_id  fk
    jsonb payload
    text  action_taken
    text  status
    timestamp created_at
    timestamp executed_at
    %% Unique constraint: (external_id)
    %% Status and action_taken are ENUMs
    %% payload is channel specific API parameters
  }

  publication_metrics {
    uuid id pk
    uuid external_id
    uuid tenant_id fk
    uuid  publication_id  fk
    uuid  channel_id  fk
    timestamp snapshot_date
    jsonb metrics
    timestamp fetched_at
    %% Unique constraints: (external_id), (publication_id, snapshot_date)
  }

  schedules {
    uuid id pk
    uuid external_id
    uuid tenant_id fk
    uuid integration_profile_id fk
    boolean is_active
    text  cron_expression
    text  message_type
    timestamp created_at
    uuid  created_by
    timestamp updated_at
    uuid  updated_by
    %% Unique constraint: (external_id)
    %% Partial unique: (tenant_id, message_type) WHERE integration_profile_id IS NULL
    %% Partial unique: (integration_profile_id) WHERE integration_profile_id IS NOT NULL
    %% Message Type is an ENUM
    %% integration_profile_id is nullable - set for content_generation, null for tenant-level schedules
  }

  visual_styles {
    uuid id pk
    uuid external_id
    uuid tenant_id fk
    uuid channel_id fk
    text name
    text description
    jsonb spec
    boolean is_active
    timestamp created_at
    uuid  created_by
    timestamp updated_at
    uuid  updated_by
    %% Unique constraints: (external_id), (tenant_id, channel_id, name)
    %% spec contains VisualStyle JSON (text elements, overlays)
  }

  user_sessions {
    uuid id pk
    uuid external_id
    uuid user_id fk
    text refresh_token
    text identity_provider
    timestamp expires_at
    timestamp created_at
    timestamp updated_at
    %% Unique constraint: (external_id)
    %% refresh_token is encrypted at rest
  }

  channel_credentials {
    uuid id pk
    uuid external_id
    uuid tenant_id fk
    uuid channel_id fk
    uuid niche_id fk
    jsonb credentials
    timestamp created_at
    uuid  created_by
    timestamp updated_at
    uuid  updated_by
    %% Unique constraint: (external_id)
    %% Partial unique: (tenant_id, channel_id, niche_id) WHERE niche_id IS NOT NULL
    %% Partial unique: (tenant_id, channel_id) WHERE niche_id IS NULL
    %% niche_id is nullable — NULL means tenant-level fallback credentials
    %% credentials contains channel-specific auth (API keys, tokens)
  }

```
