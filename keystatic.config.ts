import { config, fields, collection } from '@keystatic/core';

const isGitHubMode =
  typeof process !== 'undefined' && process.env.PUBLIC_KEYSTATIC_MODE === 'github';

export default config({
  storage: isGitHubMode
    ? {
        kind: 'github',
        repo: 'gbimantoro/senalogy-web',
      }
    : {
        kind: 'local',
      },
  ui: {
    brand: { name: 'Senalogy CMS' },
  },
  collections: {
    blog: collection({
      label: 'Blog & Publikasi Klinis',
      slugField: 'title',
      path: 'src/content/blog/*',
      format: { contentField: 'content' },
      schema: {
        title: fields.slug({ name: { label: 'Judul Artikel' } }),
        cluster: fields.text({ label: 'Kategori Topik' }),
        cluster_number: fields.integer({ label: 'Urutan Kategori', defaultValue: 1 }),
        article_number: fields.integer({ label: 'Nomor Artikel', defaultValue: 1 }),
        focus_keyword: fields.text({ label: 'Kata Kunci Utama' }),
        secondary_keywords: fields.array(fields.text({ label: 'Kata Kunci' }), {
          label: 'Kata Kunci Sekunder',
          itemLabel: (props) => props.value,
        }),
        date: fields.text({ label: 'Tanggal Publikasi (YYYY-MM-DD)' }),
        dateModified: fields.text({ label: 'Tanggal Pembaruan (YYYY-MM-DD)' }),
        author: fields.text({ label: 'Penulis', defaultValue: 'Tim Kontributor Artikel' }),
        reviewer: fields.text({ label: 'Reviewer Medis', defaultValue: 'dr. G. Bimantoro & Tim Medis Senalogy' }),
        reading_time: fields.text({ label: 'Estimasi Baca', defaultValue: '7 Menit' }),
        geo_scope: fields.text({ label: 'Cakupan GEO', defaultValue: 'Indonesia' }),
        meta_description: fields.text({ label: 'Meta Description (150-155 karakter)', multiline: true }),
        cover_image: fields.text({ label: 'Gambar Sampul (/images/blog/...)' }),
        funnel_stage: fields.select({
          label: 'Tahap Funnel',
          options: [
            { label: 'TOFU (Edukasi)', value: 'TOFU' },
            { label: 'MOFU (Evaluasi)', value: 'MOFU' },
            { label: 'BOFU (Keputusan)', value: 'BOFU' },
          ],
          defaultValue: 'MOFU',
        }),
        money_page: fields.text({ label: 'Halaman Komersial Target', defaultValue: '/solusi/cloud-pacs/' }),
        content: fields.markdoc({ label: 'Konten Artikel', extension: 'md' }),
      },
    }),
  },
});
