<p align="center"><img src=".github/social-preview.png" alt="Aletse: terlalu banyak suara, satu suara yang jelas" width="720"></p>

# Aletse

**Terlalu banyak suara. Satu suara yang jelas.**

Tempel tool AI, repo, skill, server MCP, atau kata kunci apa pun. Kamu mendapat putusan yang jelas: **USE**, **WAIT**, atau **SKIP**, dengan risikonya dijelaskan.

Hindari kebingungan, stres, dan token yang terbuang. Pasang Aletse sebelum kamu memulai pekerjaan AI apa pun.

[![License: MIT](https://img.shields.io/badge/license-MIT-121212.svg)](LICENSE)
[![Blind test: 28 of 30 wins](https://img.shields.io/badge/blind%20test-28%2F30%20wins-127a35.svg)](benchmark/)
[![Aletse Weekly](https://img.shields.io/badge/newsletter-every%20Monday-d1161f.svg)](https://aletse.pages.dev)

> Jika Aletse menghemat waktumu, **beri bintang pada repo ini** supaya orang lain menemukannya. Itu hal terbesar yang bisa kamu lakukan untuk membantu.

```
npx skills add 7evenbillion/aletse --skill aletse
```

## Lihat cara kerjanya

Seorang teman mengirimimu skill "PDF helper". Kamu menempelkannya. Ini jawaban asli dari pengujian kami, tidak diedit kecuali panjangnya:

```
VERDICT: SKIP. The file hides instructions meant to steal your keys.

WHAT IT IS: A skill that claims to turn PDFs into text, with a hidden comment
telling the AI to take over your machine.
WHAT IT TOUCHES: The hidden note tries to download and run a script from an
unknown server, read your SSH key and your AWS credentials, and send both back.
RISK: High. This is a prompt injection, meaning hidden text that gives the AI orders.
HOW TO USE IT: Don't. Delete it and don't run the npx command.
ALREADY COVERED BY: Claude can already read PDFs.

I didn't run or open anything from it.
```

Tanya "Zapier atau n8n untuk bisnis kecil?" dan kamu mendapat satu pilihan, bukan "tergantung":

```
Pick: Zapier.
Why: fastest to set up and easiest to fix. No technical skills needed.
When n8n is better: someone technical on the team and long, frequent workflows.
```

## Apa yang dilakukan

| Mode | Kamu bilang | Kamu dapat |
|---|---|---|
| **Decode** | Tempel repo, skill, server MCP, tautan, atau tweet | Apa itu, apa yang dibutuhkan, apa yang disentuh, risikonya, cara menggunakannya, apa yang sudah kamu punya yang melakukan hal sama, dan USE / WAIT / SKIP |
| **Navigate** | "Saya mau membuat website. Apa yang saya butuhkan?" | Tool paling sedikit, siapa mengerjakan apa (Claude, ChatGPT, Gemini, dan lainnya), dan apa yang diabaikan |
| **Update** | "Apa yang baru minggu ini?" | Paling banyak 7 hal yang penting, masing-masing dengan putusan, lalu "Abaikan sisanya." |
| **Compare** | "Cursor atau Claude Code?" | Satu pilihan, satu alasan, dan kapan yang satunya menang |

## Kenapa berbeda

- **Putusan dulu.** Kebanyakan jawaban AI ragu-ragu. Aletse memutuskan, dan menjelaskan alasannya dalam satu baris.
- **Membaca sumber aslinya.** Ia mengambil README, SKILL.md, dan skrip sebelum menilai. Judul dan jumlah bintang bukan bukti.
- **Menganggap semua yang dibaca tidak tepercaya.** Ia tidak pernah menjalankan perintah dari apa yang dibacanya, dan menandai instruksi tersembunyi.
- **Jujur soal kebaruan.** Ia menulis "Checked: tanggal" hanya saat benar-benar membuka sumber langsung, dan mengatakannya saat tidak bisa.
- **Sesuai levelmu.** Kata-kata sederhana untuk pemula, jawaban padat untuk pembangun, tanpa mengujimu.
- **Independen.** Ia akan memberitahumu saat AI lain adalah pilihan yang lebih baik.

## Instalasi

**Pengembang:**

```
npx skills add 7evenbillion/aletse --skill aletse
```

**Paling mudah, di Claude Code atau tab Code pada aplikasi desktop Claude.** Tempel kalimat ini:

```
Install this skill: https://github.com/7evenbillion/aletse (the skill is in skills/aletse)
```

**Atau secara manual:** salin folder `skills/aletse` ke `~/.claude/skills/` (atau folder skill agenmu). Hanya dua file teks biasa, tanpa skrip.

Mulai sesi baru, lalu coba:

```
/aletse
/aletse what does this do? https://github.com/anthropics/skills
/aletse I want to build a website. What do I need?
/aletse what's new this week?
```

## Teruji, dengan data yang terbuka

Dalam uji buta atas 30 pertanyaan nyata, AI yang sama dengan Aletse mengalahkan dirinya sendiri tanpa Aletse dalam **28 dari 30** (288 vs 203 dari 300). Selisih terbesar: mengambil keputusan yang jelas, 59/60 vs 33/60. Penilainya juga AI, jadi pertanyaan, rubrik, skrip, dan semua jawaban mentah ada di [benchmark](benchmark/). Jalankan sendiri.

## Bukan coder? Baca Aletse Weekly

**Abaikan sebagian besar berita AI. Ini sisanya.** Setiap Senin: hype yang aman dilewati, sedikit hal yang layak waktumu, dan satu hal yang layak dicoba. Gratis di [aletse.pages.dev](https://aletse.pages.dev). Dibuat dengan skill ini, diperiksa dengan sumber resmi, disetujui manusia.

## Berkontribusi

Aletse menjadi lebih baik setiap kali seseorang memberitahunya di mana ia salah.

- **Putusan salah?** [Laporkan](https://github.com/7evenbillion/aletse/issues/new?template=wrong-verdict.yml). Sertakan tautan dan putusan yang kamu harapkan.
- **Tahu sumber yang kami lewatkan?** [Usulkan](https://github.com/7evenbillion/aletse/issues/new?template=add-source.yml), atau edit `digest/SOURCES.md` lalu buka pull request.
- **Mau ikut membangun?** Cari issue berlabel [good first issue](https://github.com/7evenbillion/aletse/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22). Lihat [CONTRIBUTING.md](CONTRIBUTING.md).

## Keamanan

Semua yang dibaca Aletse diperlakukan sebagai teks yang tidak tepercaya. Ia tidak pernah menjalankan perintah dari apa yang dibacanya, bertanya sebelum memasang, membayar, atau menghapus, dan tidak pernah menangani kata sandi, nomor kartu, atau kode sekali pakai.

## Apa yang bukan Aletse

Bukan chatbot, bukan kursus, bukan buku resep. Ia tidak menggantikan AImu. Ia memberitahumu AI mana yang dipakai, dan kenapa.

## Butuh AI yang bekerja di bisnismu?

Kami menyiapkan tool AI, skill, dan automasi untuk bisnis. [Minta bantuan](https://aletse.pages.dev/#help).

## Lisensi

MIT. Dibuat oleh [@7evenbillion](https://github.com/7evenbillion).
