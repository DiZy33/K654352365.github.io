# Последовательность ходьбы

Инструмент: встроенный Imagegen, прозрачный фон. Референс: assets/anniversary/scene/hero-walk.png.
Результат: assets/anniversary/scene/hero-walk-cycle.png; рабочая копия WebP — lossless экспорт без изменения изображения.

Промпт:

Create a production 2D game WALK CYCLE SPRITE SHEET using the provided woman as exact identity/clothing/style reference. One image: FOUR equal-width cells in ONE HORIZONTAL ROW, each cell a full-body same-size side-view woman facing RIGHT, no camera change, exactly same face and copper curly hair, burgundy hoodie, dark charcoal wide jeans and BLACK Puma Speedcat with white curved stripe. Four sequential poses of one natural walking cycle: 1 right leg forward left back, 2 legs passing underneath hips, 3 left leg forward right back, 4 legs passing opposite phase. Arms counter-swing, subtle hair secondary motion, feet land on same horizontal baseline in all cells. Head same height and body scale across all cells; no cropping or overlaps between cells; each woman centered in her quarter. Transparent background true alpha, no ground/shadow, no text/numbers/borders. Painterly detailed style matching source, keep same recognizable face. Canvas landscape wide enough for four tall figures. This is animation keyframes, NOT four different people or outfits.

Генератор разместил позы с разными промежутками; scene.mjs учитывает центры поз, не изменяя исходный растр. Спрайт отображается только после загрузки атласа; до этого доступна прежняя поза.
