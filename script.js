/* 數字、天氣、衣物：每排五個 */
.word-grid.number-grid {
  grid-template-columns: repeat(5, minmax(0, 1fr)) !important;
}

/* 天氣句型：每排四個 */
.word-grid.sentence-grid {
  grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
}

/* 冰淇淋顏色：每排六個 */
.word-grid.color-grid {
  grid-template-columns: repeat(6, minmax(0, 1fr)) !important;
}

/* 冰淇淋句型：每排三個 */
.word-grid.ice-sentence-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
}

/* 單複數文法圖片 */
.grammar-chart {
  display: block;
  width: 100%;
  height: auto;
  margin: 24px auto;
  border-radius: 18px;
}
