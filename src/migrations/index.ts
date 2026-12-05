import * as migration_20260419_173108 from './20260419_173108';
import * as migration_20260509_000000 from './20260509_000000';
import * as migration_20260512_000000 from './20260512_000000';
import * as migration_20260513_000000 from './20260513_000000';
import * as migration_20260513_120000 from './20260513_120000';
import * as migration_20260513_180000_locked_documents_rels from './20260513_180000_locked_documents_rels';
import * as migration_20260515_180000_drop_blog_posts_published from './20260515_180000_drop_blog_posts_published';
import * as migration_20260517_211549 from './20260517_211549';
import * as migration_20260611_170134 from './20260611_170134';
import * as migration_20260613_200000_media_fields from './20260613_200000_media_fields';
import * as migration_20260613_220000_hero_block_image from './20260613_220000_hero_block_image';
import * as migration_20261023_000000_search_collection from './20261023_000000_search_collection';
import * as migration_20261202_000000_reset_password_requested_at from './20261202_000000_reset_password_requested_at';
import * as migration_20261202_010000_leads_name_optional from './20261202_010000_leads_name_optional';
import * as migration_20261202_020000_media_object_key from './20261202_020000_media_object_key';
import * as migration_20261205_000000_clear_dev_push_marker from './20261205_000000_clear_dev_push_marker';

export const migrations = [
  {
    up: migration_20260419_173108.up,
    down: migration_20260419_173108.down,
    name: '20260419_173108',
  },
  {
    up: migration_20260509_000000.up,
    down: migration_20260509_000000.down,
    name: '20260509_000000',
  },
  {
    up: migration_20260512_000000.up,
    down: migration_20260512_000000.down,
    name: '20260512_000000',
  },
  {
    up: migration_20260513_000000.up,
    down: migration_20260513_000000.down,
    name: '20260513_000000',
  },
  {
    up: migration_20260513_120000.up,
    down: migration_20260513_120000.down,
    name: '20260513_120000',
  },
  {
    up: migration_20260513_180000_locked_documents_rels.up,
    down: migration_20260513_180000_locked_documents_rels.down,
    name: '20260513_180000_locked_documents_rels',
  },
  {
    up: migration_20260515_180000_drop_blog_posts_published.up,
    down: migration_20260515_180000_drop_blog_posts_published.down,
    name: '20260515_180000_drop_blog_posts_published',
  },
  {
    up: migration_20260517_211549.up,
    down: migration_20260517_211549.down,
    name: '20260517_211549',
  },
  {
    up: migration_20260611_170134.up,
    down: migration_20260611_170134.down,
    name: '20260611_170134'
  },
  {
    up: migration_20260613_200000_media_fields.up,
    down: migration_20260613_200000_media_fields.down,
    name: '20260613_200000_media_fields',
  },
  {
    up: migration_20260613_220000_hero_block_image.up,
    down: migration_20260613_220000_hero_block_image.down,
    name: '20260613_220000_hero_block_image',
  },
  {
    up: migration_20261023_000000_search_collection.up,
    down: migration_20261023_000000_search_collection.down,
    name: '20261023_000000_search_collection',
  },
  {
    up: migration_20261202_000000_reset_password_requested_at.up,
    down: migration_20261202_000000_reset_password_requested_at.down,
    name: '20261202_000000_reset_password_requested_at',
  },
  {
    up: migration_20261202_010000_leads_name_optional.up,
    down: migration_20261202_010000_leads_name_optional.down,
    name: '20261202_010000_leads_name_optional',
  },
  {
    up: migration_20261202_020000_media_object_key.up,
    down: migration_20261202_020000_media_object_key.down,
    name: '20261202_020000_media_object_key',
  },
  {
    up: migration_20261205_000000_clear_dev_push_marker.up,
    down: migration_20261205_000000_clear_dev_push_marker.down,
    name: '20261205_000000_clear_dev_push_marker',
  },
];
