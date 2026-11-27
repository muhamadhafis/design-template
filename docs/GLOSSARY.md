# Glossary

- **Token**: CSS Custom Property (`--ui-*`) yang mendefinisikan nilai warna, tipografi, radius, z-index, dan bayangan.
- **Registry**: Kumpulan file sumber komponen (`registry/css`, `registry/react`, `registry/blade`) dan manifest `registry/index.json` yang disalin ke project target oleh CLI.
- **Adapter**: Pembungkus komponen tipis di React (`.tsx`) atau Laravel/Blade (`.blade.php`) yang menghasilkan markup dan atribut `data-*` identik untuk dikonsumsi oleh Vanilla CSS.
- **Barrel (`ui.css`)**: File CSS entry point di project target yang mengimpor `tokens.css`, `base.css`, dan CSS komponen yang terpasang.
