/**
 * Camada de marcas: principais produtos industrializados do mercado brasileiro,
 * com valores por 100 g (ou 100 ml) e a porção de referência do rótulo.
 *
 * Fonte: rótulos publicados pelas marcas (valores de memória de treinamento,
 * conferidos por plausibilidade — podem divergir alguns % de reformulações
 * recentes). Para precisão absoluta de um produto específico, o usuário pode
 * cadastrá-lo como alimento próprio copiando o rótulo físico.
 *
 * Formato: { n, kcal, p, c, g, m?: [[rótulo, gramas]], l?: 1 }
 */
export const MARCAS = [
  // ---- Refrigerantes e bebidas ----
  { n: 'Refrigerante Coca-Cola original', kcal: 42, p: 0, c: 10.6, g: 0, l: 1, m: [['lata (350 ml)', 350], ['copo (250 ml)', 250], ['garrafa (600 ml)', 600]] },
  { n: 'Refrigerante Coca-Cola sem açúcar (zero)', kcal: 0, p: 0, c: 0, g: 0, l: 1, m: [['lata (350 ml)', 350], ['garrafa (600 ml)', 600]] },
  { n: 'Refrigerante Guaraná Antarctica', kcal: 39, p: 0, c: 10, g: 0, l: 1, m: [['lata (350 ml)', 350], ['copo (250 ml)', 250]] },
  { n: 'Refrigerante Guaraná Antarctica zero', kcal: 0, p: 0, c: 0, g: 0, l: 1, m: [['lata (350 ml)', 350]] },
  { n: 'Refrigerante Fanta laranja', kcal: 44, p: 0, c: 11, g: 0, l: 1, m: [['lata (350 ml)', 350]] },
  { n: 'Refrigerante Fanta uva', kcal: 48, p: 0, c: 12, g: 0, l: 1, m: [['lata (350 ml)', 350]] },
  { n: 'Refrigerante Sprite', kcal: 30, p: 0, c: 7.4, g: 0, l: 1, m: [['lata (350 ml)', 350]] },
  { n: 'Refrigerante Pepsi', kcal: 43, p: 0, c: 10.8, g: 0, l: 1, m: [['lata (350 ml)', 350]] },
  { n: 'Refrigerante Pepsi Black (zero)', kcal: 0, p: 0, c: 0, g: 0, l: 1, m: [['lata (350 ml)', 350]] },
  { n: 'Refrigerante Sukita laranja', kcal: 45, p: 0, c: 11.2, g: 0, l: 1, m: [['lata (350 ml)', 350]] },
  { n: 'Refrigerante Soda Antarctica', kcal: 42, p: 0, c: 10.5, g: 0, l: 1, m: [['lata (350 ml)', 350]] },
  { n: 'Refrigerante Schweppes Citrus', kcal: 33, p: 0, c: 8, g: 0, l: 1, m: [['lata (350 ml)', 350]] },
  { n: 'Refrigerante H2OH! limoneto', kcal: 8, p: 0, c: 1.9, g: 0, l: 1, m: [['garrafa (500 ml)', 500]] },
  { n: 'Refrigerante Dolly guaraná', kcal: 41, p: 0, c: 10.3, g: 0, l: 1, m: [['copo (250 ml)', 250], ['garrafa (600 ml)', 600]] },
  { n: 'Refrigerante Tubaína', kcal: 45, p: 0, c: 11.3, g: 0, l: 1, m: [['copo (250 ml)', 250]] },
  { n: 'Suco Del Valle uva (néctar)', kcal: 47, p: 0, c: 11.5, g: 0, l: 1, m: [['copo (250 ml)', 250], ['caixinha (200 ml)', 200]] },
  { n: 'Suco Del Valle laranja (néctar)', kcal: 44, p: 0.2, c: 10.6, g: 0, l: 1, m: [['copo (250 ml)', 250], ['caixinha (200 ml)', 200]] },
  { n: 'Suco Natural One laranja 100%', kcal: 45, p: 0.6, c: 10.4, g: 0, l: 1, m: [['copo (250 ml)', 250]] },
  { n: 'Suco Natural One uva 100%', kcal: 60, p: 0.2, c: 14.6, g: 0, l: 1, m: [['copo (250 ml)', 250]] },
  { n: 'Suco Maguary caju (néctar)', kcal: 42, p: 0.1, c: 10.4, g: 0, l: 1, m: [['copo (250 ml)', 250]] },
  { n: 'Refresco em pó Tang laranja (preparado)', kcal: 4, p: 0, c: 1, g: 0, l: 1, m: [['copo (200 ml)', 200]] },
  { n: 'Água de coco Kero Coco', kcal: 19, p: 0, c: 4.6, g: 0, l: 1, m: [['caixinha (200 ml)', 200], ['garrafa (1 L)', 1000]] },
  { n: 'Água de coco Sococo', kcal: 20, p: 0, c: 4.8, g: 0, l: 1, m: [['caixinha (200 ml)', 200]] },
  { n: 'Chá Matte Leão natural', kcal: 26, p: 0, c: 6.4, g: 0, l: 1, m: [['copo (300 ml)', 300]] },
  { n: 'Chá Lipton Ice Tea limão', kcal: 24, p: 0, c: 5.9, g: 0, l: 1, m: [['lata (340 ml)', 340]] },
  { n: 'Energético Monster Energy', kcal: 47, p: 0, c: 11.6, g: 0, l: 1, m: [['lata (473 ml)', 473]] },
  { n: 'Energético Red Bull', kcal: 46, p: 0, c: 11, g: 0, l: 1, m: [['lata (250 ml)', 250]] },
  { n: 'Energético TNT original', kcal: 43, p: 0, c: 10.5, g: 0, l: 1, m: [['lata (269 ml)', 269]] },
  { n: 'Isotônico Gatorade limão', kcal: 24, p: 0, c: 6, g: 0, l: 1, m: [['garrafa (500 ml)', 500]] },
  { n: 'Isotônico Powerade', kcal: 24, p: 0, c: 6, g: 0, l: 1, m: [['garrafa (500 ml)', 500]] },

  // ---- Cervejas e bebidas alcoólicas ----
  { n: 'Cerveja Skol pilsen', kcal: 42, p: 0.2, c: 3.3, g: 0, l: 1, m: [['lata (350 ml)', 350], ['garrafa (600 ml)', 600]] },
  { n: 'Cerveja Brahma Chopp', kcal: 42, p: 0.3, c: 3.4, g: 0, l: 1, m: [['lata (350 ml)', 350], ['garrafa (600 ml)', 600]] },
  { n: 'Cerveja Antarctica Original', kcal: 45, p: 0.4, c: 3.5, g: 0, l: 1, m: [['garrafa (600 ml)', 600]] },
  { n: 'Cerveja Heineken', kcal: 42, p: 0.4, c: 3.2, g: 0, l: 1, m: [['long neck (330 ml)', 330], ['lata (350 ml)', 350]] },
  { n: 'Cerveja Amstel', kcal: 41, p: 0.3, c: 3.1, g: 0, l: 1, m: [['lata (350 ml)', 350]] },
  { n: 'Cerveja Budweiser', kcal: 41, p: 0.4, c: 3, g: 0, l: 1, m: [['long neck (330 ml)', 330], ['lata (350 ml)', 350]] },
  { n: 'Cerveja Stella Artois', kcal: 44, p: 0.5, c: 3.3, g: 0, l: 1, m: [['long neck (330 ml)', 330]] },
  { n: 'Cerveja Corona Extra', kcal: 42, p: 0.3, c: 3.6, g: 0, l: 1, m: [['long neck (330 ml)', 330]] },
  { n: 'Cerveja Spaten', kcal: 44, p: 0.5, c: 3.2, g: 0, l: 1, m: [['lata (350 ml)', 350]] },
  { n: 'Cerveja Eisenbahn pilsen', kcal: 43, p: 0.5, c: 3.3, g: 0, l: 1, m: [['long neck (355 ml)', 355]] },
  { n: 'Cerveja Petra Origem puro malte', kcal: 44, p: 0.4, c: 3.4, g: 0, l: 1, m: [['lata (350 ml)', 350]] },
  { n: 'Cerveja Itaipava', kcal: 41, p: 0.2, c: 3.2, g: 0, l: 1, m: [['lata (350 ml)', 350]] },
  { n: 'Cerveja Skol Beats Senses', kcal: 65, p: 0, c: 8.2, g: 0, l: 1, m: [['long neck (313 ml)', 313]] },
  { n: 'Ice Smirnoff', kcal: 63, p: 0, c: 8.5, g: 0, l: 1, m: [['long neck (275 ml)', 275]] },
  { n: 'Cachaça 51', kcal: 231, p: 0, c: 0, g: 0, l: 1, m: [['dose (50 ml)', 50]] },
  { n: 'Vodka Smirnoff', kcal: 235, p: 0, c: 0, g: 0, l: 1, m: [['dose (50 ml)', 50]] },

  // ---- Lácteos: leites e achocolatados ----
  { n: 'Leite integral Itambé', kcal: 60, p: 3, c: 4.7, g: 3.2, l: 1, m: [['copo (200 ml)', 200]] },
  { n: 'Leite integral Piracanjuba', kcal: 60, p: 3, c: 4.7, g: 3.2, l: 1, m: [['copo (200 ml)', 200]] },
  { n: 'Leite desnatado Piracanjuba', kcal: 35, p: 3.1, c: 4.9, g: 0, l: 1, m: [['copo (200 ml)', 200]] },
  { n: 'Leite semidesnatado Elegê', kcal: 45, p: 3, c: 4.7, g: 1.3, l: 1, m: [['copo (200 ml)', 200]] },
  { n: 'Leite Ninho integral (pó)', kcal: 497, p: 25.7, c: 39.7, g: 26.5, m: [['colher de sopa (13 g)', 13], ['copo preparado (26 g pó)', 26]] },
  { n: 'Leite Molico desnatado (pó)', kcal: 357, p: 34.5, c: 51.5, g: 0.9, m: [['colher de sopa (10 g)', 10]] },
  { n: 'Leite condensado Moça (Nestlé)', kcal: 313, p: 7.4, c: 56.7, g: 6.6, m: [['colher de sopa (20 g)', 20]] },
  { n: 'Creme de leite Nestlé (lata)', kcal: 251, p: 2.1, c: 4.5, g: 25, m: [['colher de sopa (15 g)', 15]] },
  { n: 'Achocolatado Nescau (pó)', kcal: 379, p: 4.7, c: 84, g: 2.6, m: [['colher de sopa (20 g)', 20]] },
  { n: 'Achocolatado Toddy (pó)', kcal: 380, p: 4, c: 85, g: 2.5, m: [['colher de sopa (20 g)', 20]] },
  { n: 'Toddynho (bebida láctea)', kcal: 88, p: 2, c: 13.5, g: 2.9, l: 1, m: [['caixinha (200 ml)', 200]] },
  { n: 'Nescau Prontinho (bebida láctea)', kcal: 74, p: 2.3, c: 13, g: 1.5, l: 1, m: [['caixinha (200 ml)', 200]] },
  { n: 'Bebida láctea Chocomilk', kcal: 80, p: 2.1, c: 13.8, g: 1.9, l: 1, m: [['caixinha (200 ml)', 200]] },

  // ---- Iogurtes e fermentados ----
  { n: 'Iogurte Danone morango (polpa)', kcal: 82, p: 2.4, c: 14.5, g: 1.5, m: [['pote (170 g)', 170], ['bandeja 4x90 g (1 un)', 90]] },
  { n: 'Iogurte Activia morango', kcal: 78, p: 3.4, c: 13, g: 1.4, m: [['pote (170 g)', 170]] },
  { n: 'Iogurte Activia natural', kcal: 60, p: 4.1, c: 6.5, g: 1.9, m: [['pote (170 g)', 170]] },
  { n: 'Iogurte natural integral Nestlé', kcal: 65, p: 3.9, c: 5.7, g: 3, m: [['pote (160 g)', 160]] },
  { n: 'Iogurte natural desnatado Nestlé', kcal: 41, p: 4.2, c: 5.9, g: 0, m: [['pote (160 g)', 160]] },
  { n: 'Iogurte grego Vigor tradicional', kcal: 122, p: 5.2, c: 15.5, g: 4.3, m: [['pote (90 g)', 90], ['pote (100 g)', 100]] },
  { n: 'Iogurte grego Danone tradicional', kcal: 118, p: 4.8, c: 15.8, g: 4, m: [['pote (90 g)', 90]] },
  { n: 'Iogurte grego Nestlé tradicional', kcal: 120, p: 5, c: 15.6, g: 4.2, m: [['pote (90 g)', 90]] },
  { n: 'Iogurte YoPRO 15g proteínas morango', kcal: 64, p: 6, c: 6.8, g: 1.2, l: 1, m: [['garrafa (250 ml)', 250]] },
  { n: 'Iogurte YoPRO 23g proteínas chocolate', kcal: 68, p: 9.2, c: 5, g: 1.1, l: 1, m: [['garrafa (250 ml)', 250]] },
  { n: 'Iogurte proteico Piracanjuba Whey ProForce morango', kcal: 62, p: 8.6, c: 6.6, g: 0, l: 1, m: [['garrafa (250 ml)', 250]] },

  // Piracanjuba ProForce — a linha proteica que até pouco tempo se chamava
  // "Piracanjuba Whey". O nome mudou, o produto não, e as prateleiras ainda
  // usam os dois: por isso os dois estão no nome guardado.
  //
  // A de 23 g traz ainda 4 g de colágeno e 5 g de BCAA, e o perfil por 100 ml
  // vem de duas fontes independentes que concordam — a tabela de varejo da
  // caixinha (170 kcal, 17 g de carboidrato, 0,8 g de gordura em 250 ml) e o
  // Open Food Facts (68 kcal e 9,2 g de proteína por 100 ml). Há varejista
  // publicando 120 kcal na mesma caixinha, e isso não pode estar certo: só a
  // proteína já são 92 kcal, e sobrariam 28 para todo o resto.
  { n: 'Piracanjuba ProForce cacau (bebida láctea whey, 23 g de proteína, 250 ml)', kcal: 68, p: 9.2, c: 6.8, g: 0.3, l: 1, m: [['caixinha (250 ml)', 250]] },
  { n: 'Piracanjuba ProForce cookies and cream (bebida láctea whey, 23 g de proteína, 250 ml)', kcal: 68, p: 9.2, c: 6.8, g: 0.3, l: 1, m: [['caixinha (250 ml)', 250]] },
  { n: 'Piracanjuba ProForce chocolate (bebida láctea whey, 15 g de proteína, 250 ml)', kcal: 60, p: 6, c: 8.4, g: 0, l: 1, m: [['caixinha (250 ml)', 250], ['caixa (1 L)', 1000]] },
  { n: 'Iogurte Vigor Viv morango (bandeja)', kcal: 85, p: 2.6, c: 15, g: 1.6, m: [['unidade (90 g)', 90]] },
  { n: 'Danoninho morango', kcal: 105, p: 5.6, c: 14.4, g: 2.7, m: [['unidade (45 g)', 45], ['bandeja 8 un (360 g)', 360]] },
  { n: 'Chambinho (Nestlé) morango', kcal: 103, p: 5.5, c: 14, g: 2.8, m: [['unidade (45 g)', 45]] },
  { n: 'Leite fermentado Yakult', kcal: 66, p: 1.1, c: 15.1, g: 0, l: 1, m: [['frasco (80 ml)', 80]] },
  { n: 'Leite fermentado Chamyto', kcal: 70, p: 1.5, c: 14.8, g: 0.6, l: 1, m: [['frasco (80 ml)', 80]] },
  { n: 'Iogurte líquido Batavo morango', kcal: 75, p: 2.2, c: 13.6, g: 1.3, l: 1, m: [['garrafa (170 g)', 170], ['garrafa (900 g)', 900]] },

  // ---- Queijos, requeijões e margarinas ----
  { n: 'Requeijão Catupiry original', kcal: 260, p: 9, c: 3, g: 24, m: [['colher de sopa (30 g)', 30]] },
  { n: 'Requeijão Vigor tradicional', kcal: 240, p: 8.5, c: 3.5, g: 22, m: [['colher de sopa (30 g)', 30]] },
  { n: 'Requeijão Danúbio light', kcal: 165, p: 10, c: 4.5, g: 12, m: [['colher de sopa (30 g)', 30]] },
  { n: 'Queijo Polenghinho', kcal: 269, p: 12, c: 3.8, g: 23, m: [['unidade (17 g)', 17]] },
  { n: 'Queijo mussarela Tirolez (fatiado)', kcal: 330, p: 22.7, c: 3, g: 25.3, m: [['fatia (20 g)', 20]] },
  { n: 'Queijo prato Sadia (fatiado)', kcal: 360, p: 23, c: 2, g: 29, m: [['fatia (20 g)', 20]] },
  { n: 'Queijo minas frescal Tirolez', kcal: 240, p: 17, c: 3.2, g: 17.6, m: [['fatia (30 g)', 30]] },
  { n: 'Cream cheese Philadelphia original', kcal: 255, p: 5.5, c: 5, g: 24, m: [['colher de sopa (30 g)', 30]] },
  { n: 'Queijo parmesão ralado Faixa Azul', kcal: 450, p: 35, c: 4, g: 32, m: [['colher de sopa (10 g)', 10]] },
  { n: 'Margarina Qualy com sal', kcal: 540, p: 0, c: 0, g: 60, m: [['colher de sopa (14 g)', 14], ['ponta de faca (5 g)', 5]] },
  { n: 'Margarina Deline', kcal: 360, p: 0, c: 0, g: 40, m: [['colher de sopa (14 g)', 14]] },
  { n: 'Margarina Becel original', kcal: 540, p: 0, c: 0, g: 60, m: [['colher de sopa (14 g)', 14]] },
  { n: 'Manteiga Aviação com sal', kcal: 733, p: 0.7, c: 0, g: 81, m: [['colher de sopa (14 g)', 14], ['ponta de faca (5 g)', 5]] },

  // ---- Frios e embutidos ----
  { n: 'Presunto cozido Sadia (fatiado)', kcal: 120, p: 15, c: 2.5, g: 5.5, m: [['fatia (15 g)', 15]] },
  { n: 'Presunto cozido Seara (fatiado)', kcal: 118, p: 14.5, c: 2.8, g: 5.3, m: [['fatia (15 g)', 15]] },
  { n: 'Peito de peru defumado Sadia (fatiado)', kcal: 97, p: 16.7, c: 2.4, g: 2.2, m: [['fatia (15 g)', 15]] },
  { n: 'Blanquet de peru Sadia', kcal: 95, p: 14, c: 3.5, g: 2.8, m: [['fatia (15 g)', 15]] },
  { n: 'Apresuntado Perdigão', kcal: 130, p: 13, c: 4, g: 7, m: [['fatia (15 g)', 15]] },
  { n: 'Mortadela Ceratti tradicional', kcal: 275, p: 12, c: 3.5, g: 23.5, m: [['fatia (15 g)', 15]] },
  { n: 'Mortadela Perdigão Ouro', kcal: 260, p: 11.5, c: 4, g: 22, m: [['fatia (15 g)', 15]] },
  { n: 'Salame italiano Sadia (fatiado)', kcal: 400, p: 25, c: 1.5, g: 33, m: [['fatia (10 g)', 10]] },
  { n: 'Salsicha hot dog Perdigão', kcal: 257, p: 12, c: 4.5, g: 21, m: [['unidade (50 g)', 50]] },
  { n: 'Salsicha hot dog Sadia', kcal: 250, p: 12.5, c: 4.2, g: 20.4, m: [['unidade (50 g)', 50]] },
  { n: 'Linguiça toscana Sadia', kcal: 285, p: 15, c: 1, g: 25, m: [['gomo (60 g)', 60]] },
  { n: 'Hot Pocket X-Picanha Sadia (sanduíche congelado)', kcal: 251, p: 13.8, c: 22.8, g: 11, m: [['unidade (145 g)', 145]] },
  { n: 'Linguiça calabresa Seara', kcal: 320, p: 17, c: 2, g: 27, m: [['unidade (80 g)', 80], ['fatia (10 g)', 10]] },
  { n: 'Bacon defumado Sadia (fatiado)', kcal: 380, p: 15, c: 1, g: 35, m: [['fatia (12 g)', 12]] },
  { n: 'Peito de frango defumado Sadia (fatiado)', kcal: 100, p: 17, c: 2.5, g: 2.5, m: [['fatia (15 g)', 15]] },
  { n: 'Mignoneto Sadia filé mignon suíno (fatiado)', kcal: 92, p: 16, c: 2, g: 2.2, m: [['fatia (~13 g)', 13], ['porção 3 fatias (40 g)', 40], ['embalagem (180 g)', 180]] },

  // ---- Congelados e pratos prontos ----
  { n: 'Nuggets de frango Sadia tradicional', kcal: 250, p: 13, c: 17, g: 14, m: [['unidade (17 g)', 17], ['porção 5 un (85 g)', 85]] },
  { n: 'Nuggets de frango Perdigão', kcal: 245, p: 12.5, c: 17.5, g: 13.5, m: [['unidade (17 g)', 17]] },
  { n: 'Empanado Sadia Rodelinha', kcal: 260, p: 12, c: 18, g: 15, m: [['unidade (18 g)', 18]] },
  { n: 'Steak de frango Perdigão', kcal: 240, p: 13, c: 16, g: 13.5, m: [['unidade (100 g)', 100]] },
  { n: 'Lasanha à bolonhesa Sadia (congelada)', kcal: 135, p: 6.5, c: 15, g: 5.5, m: [['porção (325 g)', 325], ['embalagem (650 g)', 650]] },
  { n: 'Lasanha quatro queijos Perdigão (congelada)', kcal: 150, p: 6.8, c: 15.5, g: 7, m: [['porção (300 g)', 300]] },
  { n: 'Pizza congelada Sadia mussarela', kcal: 250, p: 10.5, c: 30, g: 9.8, m: [['fatia (115 g)', 115], ['pizza (460 g)', 460]] },
  { n: 'Pão de queijo Forno de Minas (congelado, assado)', kcal: 330, p: 5.5, c: 37, g: 17.5, m: [['unidade (20 g)', 20], ['unidade grande (50 g)', 50]] },
  { n: 'Hambúrguer bovino Sadia (grelhado)', kcal: 250, p: 15, c: 4, g: 19, m: [['unidade (56 g)', 56]] },
  { n: 'Hambúrguer Seara Gourmet', kcal: 265, p: 16, c: 2, g: 21.5, m: [['unidade (100 g)', 100]] },
  { n: 'Batata frita congelada McCain (pré-frita, assada)', kcal: 160, p: 2.4, c: 24, g: 5.8, m: [['porção (100 g)', 100]] },
  { n: 'Kibe congelado Sadia (frito)', kcal: 255, p: 12.5, c: 18, g: 14.5, m: [['unidade (40 g)', 40]] },

  // ---- Biscoitos e snacks doces ----
  { n: 'Biscoito recheado Trakinas morango', kcal: 480, p: 5, c: 68, g: 20, m: [['unidade (13 g)', 13], ['porção 3 un (39 g)', 39]] },
  { n: 'Biscoito recheado Oreo original', kcal: 480, p: 5, c: 69, g: 20, m: [['unidade (11 g)', 11], ['porção 3 un (33 g)', 33]] },
  { n: 'Biscoito recheado Negresco', kcal: 470, p: 5.2, c: 70, g: 18.5, m: [['unidade (11 g)', 11]] },
  { n: 'Biscoito recheado Passatempo chocolate', kcal: 475, p: 5.5, c: 69, g: 19.5, m: [['unidade (13 g)', 13]] },
  { n: 'Biscoito recheado Bono chocolate', kcal: 470, p: 5, c: 70, g: 18.5, m: [['unidade (14 g)', 14]] },
  { n: 'Biscoito wafer Bauducco chocolate', kcal: 510, p: 5, c: 64, g: 26, m: [['porção 3 un (30 g)', 30]] },
  { n: 'Biscoito maisena Bauducco', kcal: 440, p: 8, c: 76, g: 11.5, m: [['unidade (6 g)', 6], ['porção 5 un (30 g)', 30]] },
  { n: 'Biscoito Maria Marilan', kcal: 435, p: 8, c: 76, g: 11, m: [['unidade (6 g)', 6]] },
  { n: 'Biscoito Cream Cracker Adria', kcal: 430, p: 10, c: 68, g: 13, m: [['unidade (7 g)', 7]] },
  { n: 'Biscoito água e sal Piraquê', kcal: 425, p: 10.5, c: 70, g: 11, m: [['unidade (7 g)', 7]] },
  { n: 'Biscoito Club Social original', kcal: 470, p: 8, c: 65, g: 19, m: [['pacote individual (24 g)', 24]] },
  { n: 'Biscoito Tostines salgado', kcal: 450, p: 9.5, c: 67, g: 16, m: [['porção (30 g)', 30]] },
  { n: 'Biscoito de polvilho Globo', kcal: 430, p: 2, c: 78, g: 12, m: [['pacote (100 g)', 100], ['unidade (2 g)', 2]] },
  { n: 'Rosquinha Mabel coco', kcal: 445, p: 6.5, c: 72, g: 14.5, m: [['unidade (9 g)', 9]] },
  { n: 'Wafer Bis Lacta (unidade)', kcal: 495, p: 5.5, c: 62, g: 25, m: [['unidade (7,5 g)', 7.5], ['caixa (100,8 g)', 100.8]] },
  { n: 'Cookie Bauducco gotas de chocolate', kcal: 480, p: 6, c: 66, g: 21, m: [['pacote (60 g)', 60]] },
  { n: 'Torrada Bauducco tradicional', kcal: 410, p: 12, c: 74, g: 7, m: [['unidade (8 g)', 8]] },
  { n: 'Panettone Bauducco frutas', kcal: 355, p: 6.5, c: 55, g: 12, m: [['fatia (80 g)', 80]] },
  { n: 'Chocotone Bauducco', kcal: 390, p: 6, c: 56, g: 15.5, m: [['fatia (80 g)', 80]] },

  // ---- Chocolates e doces ----
  { n: 'Chocolate Lacta ao leite (barra)', kcal: 535, p: 6.7, c: 59, g: 30, m: [['quadrado (11 g)', 11], ['barra (80 g)', 80]] },
  { n: 'Chocolate Diamante Negro (Lacta)', kcal: 530, p: 5.5, c: 61, g: 29, m: [['barra (80 g)', 80], ['quadrado (11 g)', 11]] },
  { n: 'Chocolate Laka (Lacta)', kcal: 545, p: 6, c: 59, g: 31, m: [['barra (80 g)', 80]] },
  { n: 'Chocolate Shot (Lacta)', kcal: 545, p: 9, c: 54, g: 32, m: [['barra (80 g)', 80]] },
  { n: 'Chocolate Nestlé Classic ao leite', kcal: 535, p: 6.5, c: 59.5, g: 29.5, m: [['barra (80 g)', 80], ['quadrado (12,5 g)', 12.5]] },
  { n: 'Chocolate Prestígio (Nestlé)', kcal: 465, p: 3.5, c: 61, g: 22.5, m: [['unidade (33 g)', 33]] },
  { n: 'Chocolate Chokito (Nestlé)', kcal: 480, p: 4.5, c: 65, g: 22, m: [['unidade (32 g)', 32]] },
  { n: 'Chocolate Charge (Nestlé)', kcal: 490, p: 7, c: 58, g: 25, m: [['unidade (40 g)', 40]] },
  { n: 'Chocolate Alpino (Nestlé)', kcal: 555, p: 6, c: 55, g: 34, m: [['bombom (13 g)', 13]] },
  { n: 'Chocolate Suflair (Nestlé)', kcal: 545, p: 6.5, c: 58, g: 31, m: [['barra (50 g)', 50]] },
  { n: 'Chocolate Galak (Nestlé)', kcal: 555, p: 7, c: 57, g: 32.5, m: [['barra (80 g)', 80]] },
  { n: 'Chocolate KitKat ao leite', kcal: 520, p: 6.5, c: 60, g: 27.5, m: [['unidade 4 dedos (41,5 g)', 41.5], ['dedo (10,4 g)', 10.4]] },
  { n: 'Chocolate Snickers', kcal: 490, p: 8.5, c: 59, g: 24, m: [['unidade (45 g)', 45]] },
  { n: 'Chocolate Twix', kcal: 495, p: 4.5, c: 64, g: 24, m: [['unidade (45 g)', 45]] },
  { n: 'Chocolate M&M\'s ao leite', kcal: 490, p: 4.5, c: 70, g: 21, m: [['pacote (45 g)', 45]] },
  { n: 'Chocolate Baton ao leite (Garoto)', kcal: 540, p: 6.5, c: 58.5, g: 30.5, m: [['unidade (16 g)', 16]] },
  { n: 'Chocolate Talento Diamante ao leite com castanhas', kcal: 555, p: 8, c: 52, g: 34.5, m: [['barra (85 g)', 85], ['quadrado (10,6 g)', 10.6]] },
  { n: 'Chocolate Ferrero Rocher', kcal: 600, p: 8, c: 49, g: 41, m: [['unidade (12,5 g)', 12.5]] },
  { n: 'Bombom Sonho de Valsa (Lacta)', kcal: 505, p: 7, c: 59, g: 26.5, m: [['unidade (21,5 g)', 21.5]] },
  { n: 'Bombom Ouro Branco (Lacta)', kcal: 520, p: 6.5, c: 59, g: 28.5, m: [['unidade (21,5 g)', 21.5]] },
  { n: 'Bombom Serenata de Amor (Garoto)', kcal: 510, p: 6.5, c: 58, g: 28, m: [['unidade (22 g)', 22]] },
  { n: 'Chocolate Kinder Ovo', kcal: 560, p: 8.5, c: 53.5, g: 35, m: [['ovo (20 g)', 20]] },
  { n: 'Creme de avelã Nutella', kcal: 539, p: 6.3, c: 57.5, g: 30.9, m: [['colher de sopa (15 g)', 15], ['colher de chá (7 g)', 7]] },
  { n: 'Paçoquita (Santa Helena)', kcal: 488, p: 15, c: 47, g: 26, m: [['unidade (21 g)', 21]] },
  { n: 'Pé de moça (Santa Helena)', kcal: 460, p: 10, c: 60, g: 19, m: [['unidade (25 g)', 25]] },
  { n: 'Doce de leite Itambé', kcal: 310, p: 5.5, c: 58, g: 6.5, m: [['colher de sopa (20 g)', 20]] },
  { n: 'Goiabada Predilecta', kcal: 250, p: 0.4, c: 62, g: 0, m: [['fatia (30 g)', 30]] },
  { n: 'Bananada (bananinha) Paoletti', kcal: 280, p: 1, c: 68, g: 0.5, m: [['unidade (30 g)', 30]] },
  { n: 'Bala 7 Belo', kcal: 390, p: 0, c: 92, g: 2.5, m: [['unidade (4,6 g)', 4.6]] },

  // Dadinho — a bala de amendoim que a embalagem prateada ainda chama de
  // "IV Centenário", nome de batismo de 1954, quando São Paulo fez 400 anos.
  // O rótulo declara a unidade de 6 g: 31 kcal, C 3,9 e G 2,0, com a proteína
  // zerada porque fica abaixo de 0,5 g na porção e a regra permite arredondar.
  // Por 100 g isso reconstrói 535 kcal com P 6,5 · C 60 · G 30, que é o que
  // está aqui — bate com a porção do rótulo dentro do arredondamento dela.
  { n: 'Dadinho — bala de amendoim (IV Centenário)', kcal: 535, p: 6.5, c: 60, g: 30, m: [['unidade (6 g)', 6], ['5 unidades (30 g)', 30], ['pacote (90 g)', 90], ['pacote (180 g)', 180]] },
  { n: 'Wafer Dadinho recheado de amendoim', kcal: 466, p: 5.3, c: 56.7, g: 24.3, m: [['porção (30 g)', 30], ['pacote (130 g)', 130]] },
  { n: 'Chiclete Trident menta', kcal: 190, p: 0, c: 63, g: 0, m: [['unidade (1,8 g)', 1.8]] },

  // ---- Salgadinhos de pacote ----
  { n: 'Salgadinho Doritos queijo nacho', kcal: 500, p: 7, c: 60, g: 25, m: [['pacote (55 g)', 55], ['porção (25 g)', 25]] },
  { n: 'Salgadinho Cheetos Requeijão (Lua)', kcal: 480, p: 6.5, c: 62, g: 22, m: [['pacote (45 g)', 45]] },
  { n: 'Salgadinho Ruffles original', kcal: 520, p: 6, c: 52, g: 32, m: [['pacote (57 g)', 57], ['porção (25 g)', 25]] },
  { n: 'Salgadinho Fandangos presunto', kcal: 490, p: 6, c: 63, g: 23, m: [['pacote (45 g)', 45]] },
  { n: 'Salgadinho Torcida churrasco', kcal: 470, p: 6, c: 65, g: 20, m: [['pacote (38 g)', 38]] },
  { n: 'Batata Pringles original', kcal: 530, p: 4.5, c: 53, g: 33, m: [['porção 12 un (25 g)', 25], ['tubo (114 g)', 114]] },
  { n: 'Amendoim japonês Dori', kcal: 460, p: 15, c: 58, g: 19, m: [['pacote (70 g)', 70], ['punhado (30 g)', 30]] },
  { n: 'Amendoim ovinho Dori', kcal: 470, p: 14, c: 55, g: 21, m: [['punhado (30 g)', 30]] },
  { n: 'Amendoim torrado e salgado AGtal', kcal: 600, p: 24, c: 19, g: 48, m: [['punhado (30 g)', 30]] },
  { n: 'Mix de castanhas Agtal', kcal: 590, p: 17, c: 22, g: 48, m: [['punhado (30 g)', 30]] },
  { n: 'Pipoca de micro-ondas Yoki manteiga (pronta)', kcal: 480, p: 9, c: 55, g: 24, m: [['pacote pronto (50 g)', 50]] },

  // ---- Cereais matinais, barras e granolas ----
  { n: 'Cereal Sucrilhos Kellogg\'s', kcal: 380, p: 6.5, c: 86, g: 0.5, m: [['porção (30 g)', 30], ['xícara (25 g)', 25]] },
  { n: 'Cereal Nescau Ball', kcal: 385, p: 6.5, c: 84, g: 2.5, m: [['porção (30 g)', 30]] },
  { n: 'Cereal Corn Flakes Nestlé', kcal: 375, p: 7, c: 85, g: 0.7, m: [['porção (30 g)', 30]] },
  { n: 'Cereal NesFit aveia e mel', kcal: 380, p: 8.5, c: 79, g: 3.5, m: [['porção (30 g)', 30]] },
  { n: 'Granola Mãe Terra tradicional', kcal: 420, p: 10, c: 66, g: 12.5, m: [['porção (40 g)', 40], ['colher de sopa (15 g)', 15]] },
  { n: 'Aveia em flocos Quaker', kcal: 394, p: 14, c: 67, g: 8, m: [['colher de sopa (15 g)', 15], ['porção (30 g)', 30]] },
  { n: 'Barra de cereais Nutry banana com chocolate', kcal: 400, p: 4.5, c: 73, g: 10, m: [['unidade (22 g)', 22]] },
  { n: 'Barra de cereais Trio castanhas', kcal: 430, p: 8, c: 60, g: 17, m: [['unidade (20 g)', 20]] },
  { n: 'Barra de proteína Integralmédica Best Whey', kcal: 380, p: 33, c: 37, g: 11, m: [['unidade (33 g)', 33]] },
  { n: 'Bolinho Ana Maria original', kcal: 390, p: 5.5, c: 52, g: 17.5, m: [['unidade (40 g)', 40]] },
  { n: 'Bolinho Bauducco duo chocolate', kcal: 395, p: 5, c: 53, g: 18, m: [['unidade (40 g)', 40]] },

  // ---- Pães, massas e básicos ----
  { n: 'Pão de forma Wickbold tradicional', kcal: 255, p: 8.5, c: 47, g: 3.5, m: [['fatia (25 g)', 25]] },
  { n: 'Pão de forma integral Wickbold grão sabor', kcal: 250, p: 11, c: 41, g: 4.5, m: [['fatia (25 g)', 25]] },
  { n: 'Pão de forma Pullman tradicional', kcal: 260, p: 8, c: 48, g: 3.5, m: [['fatia (25 g)', 25]] },
  { n: 'Pão bisnaguinha Pullman', kcal: 300, p: 8, c: 54, g: 5.5, m: [['unidade (20 g)', 20]] },
  { n: 'Pão de hambúrguer Panco', kcal: 285, p: 8.5, c: 52, g: 4.5, m: [['unidade (50 g)', 50]] },
  { n: 'Pão sírio Pita Bread Wickbold', kcal: 270, p: 9, c: 54, g: 1.5, m: [['unidade (55 g)', 55]] },
  { n: 'Rap10 tradicional (Wickbold)', kcal: 300, p: 8.5, c: 52, g: 6, m: [['unidade (35 g)', 35]] },
  { n: 'Torrada Magic Toast tradicional', kcal: 400, p: 11.5, c: 72, g: 7, m: [['unidade (8,3 g)', 8.3]] },
  { n: 'Macarrão instantâneo Nissin Lámen galinha caipira (preparado)', kcal: 175, p: 3.8, c: 24, g: 7, m: [['pacote preparado (250 g)', 250]] },
  { n: 'Cup Noodles Nissin galinha', kcal: 440, p: 9, c: 55, g: 20, m: [['copo (64 g)', 64]] },
  { n: 'Macarrão Renata espaguete (cru)', kcal: 358, p: 12, c: 73, g: 1.5, m: [['porção crua (80 g)', 80]] },
  { n: 'Macarrão Adria penne (cru)', kcal: 360, p: 12.5, c: 72.5, g: 1.8, m: [['porção crua (80 g)', 80]] },
  { n: 'Arroz Tio João branco (cru)', kcal: 358, p: 7.2, c: 78.8, g: 0.3, m: [['xícara crua (100 g)', 100]] },
  { n: 'Arroz Camil integral (cru)', kcal: 360, p: 7.3, c: 77.5, g: 1.9, m: [['xícara crua (100 g)', 100]] },
  { n: 'Feijão carioca Kicaldo (cru)', kcal: 339, p: 20, c: 62, g: 1.3, m: [['xícara crua (85 g)', 85]] },
  { n: 'Farinha láctea Nestlé', kcal: 415, p: 10.5, c: 77, g: 6.5, m: [['colher de sopa (18 g)', 18]] },
  { n: 'Mucilon arroz (Nestlé)', kcal: 405, p: 7, c: 87, g: 1.5, m: [['colher de sopa (12 g)', 12]] },
  { n: 'Sustagem Kids chocolate (pó)', kcal: 400, p: 12, c: 82, g: 2.5, m: [['dose (33 g)', 33]] },

  // ---- Molhos e condimentos ----
  { n: 'Maionese Hellmann\'s tradicional', kcal: 361, p: 0.6, c: 4.5, g: 37.5, m: [['colher de sopa (12 g)', 12]] },
  { n: 'Maionese Heinz', kcal: 370, p: 0.5, c: 3.5, g: 38.5, m: [['colher de sopa (12 g)', 12]] },
  { n: 'Ketchup Heinz', kcal: 120, p: 1.2, c: 28, g: 0.1, m: [['colher de sopa (12 g)', 12], ['sachê (7 g)', 7]] },
  { n: 'Ketchup Hellmann\'s', kcal: 110, p: 1, c: 26, g: 0.1, m: [['colher de sopa (12 g)', 12]] },
  { n: 'Mostarda Hemmer', kcal: 90, p: 4.5, c: 8, g: 4.5, m: [['colher de sopa (12 g)', 12]] },
  { n: 'Molho de tomate Quero tradicional', kcal: 35, p: 1.4, c: 7, g: 0.2, m: [['porção (60 g)', 60]] },
  { n: 'Molho de tomate Elefante (extrato)', kcal: 65, p: 2.5, c: 13, g: 0.3, m: [['colher de sopa (25 g)', 25]] },
  { n: 'Molho de tomate Pomarola tradicional', kcal: 40, p: 1.3, c: 8, g: 0.4, m: [['porção (60 g)', 60]] },
  { n: 'Molho shoyu Sakura', kcal: 60, p: 4.5, c: 10, g: 0, l: 1, m: [['colher de sopa (15 ml)', 15]] },
  { n: 'Azeite de oliva extravirgem Gallo', kcal: 900, p: 0, c: 0, g: 100, l: 1, m: [['colher de sopa (13 ml)', 13], ['fio (5 ml)', 5]] },
  { n: 'Azeite de oliva Andorinha extravirgem', kcal: 900, p: 0, c: 0, g: 100, l: 1, m: [['colher de sopa (13 ml)', 13]] },
  { n: 'Óleo de soja Liza', kcal: 900, p: 0, c: 0, g: 100, l: 1, m: [['colher de sopa (13 ml)', 13]] },
  { n: 'Tempero pronto Sazón (pó)', kcal: 180, p: 8, c: 30, g: 2, m: [['sachê (5 g)', 5]] },
  { n: 'Caldo Knorr galinha (cubo)', kcal: 250, p: 8, c: 20, g: 15, m: [['cubo (9,5 g)', 9.5]] },

  // ---- Sorvetes ----
  { n: 'Sorvete Kibon Cornetto chocolate', kcal: 300, p: 4.5, c: 38, g: 14.5, m: [['unidade (66 g)', 66]] },
  { n: 'Picolé Kibon Chicabon', kcal: 320, p: 4, c: 34, g: 19, m: [['unidade (57 g)', 57]] },
  { n: 'Picolé Kibon Fruttare limão', kcal: 105, p: 0, c: 26, g: 0, m: [['unidade (60 g)', 60]] },
  { n: 'Picolé Magnum clássico (Kibon)', kcal: 330, p: 4.5, c: 33, g: 20, m: [['unidade (69 g)', 69]] },
  { n: 'Sorvete Kibon pote napolitano', kcal: 200, p: 3, c: 26, g: 9, m: [['bola (60 g)', 60], ['porção (75 g)', 75]] },
  { n: 'Sorvete Häagen-Dazs cookies & cream', kcal: 240, p: 4.5, c: 23, g: 14.5, m: [['bola (70 g)', 70]] },
  { n: 'Açaí Frooty tradicional (polpa adoçada)', kcal: 110, p: 1, c: 21, g: 3.5, m: [['copo (200 g)', 200], ['tigela (300 g)', 300]] },

  // ---- Suplementos de marcas ----
  { n: 'Whey Growth concentrado 80% (dose)', kcal: 403, p: 80, c: 10, g: 5.6, m: [['dose (30 g)', 30]] },
  { n: 'Whey Max Titanium 100% (dose)', kcal: 393, p: 70, c: 14, g: 5, m: [['dose (30 g)', 30]] },
  { n: 'Whey Dux concentrado (dose)', kcal: 400, p: 75, c: 11, g: 6, m: [['dose (30 g)', 30]] },
  { n: 'Whey Integralmédica Nutri 100% (dose)', kcal: 397, p: 73, c: 13, g: 5.5, m: [['dose (32 g)', 32]] },
  { n: 'Creatina Growth monohidratada', kcal: 0, p: 0, c: 0, g: 0, m: [['dose (3 g)', 3], ['dose (5 g)', 5]] },
  // ---- Iogurtes: variedades e linhas completas ----
  { n: "Iogurte grego Vigor desnatado (zero)", kcal: 59, p: 6.5, c: 7.5, g: 0, m: [["pote (90 g)", 90], ["pote (100 g)", 100]] },
  { n: "Iogurte grego Vigor morango", kcal: 118, p: 4.8, c: 16.5, g: 3.8, m: [["pote (90 g)", 90]] },
  { n: "Iogurte grego Vigor frutas vermelhas", kcal: 116, p: 4.8, c: 16, g: 3.8, m: [["pote (90 g)", 90]] },
  { n: "Iogurte grego Vigor mel", kcal: 125, p: 4.9, c: 18, g: 3.9, m: [["pote (90 g)", 90]] },
  { n: "Iogurte natural Vigor integral", kcal: 64, p: 3.9, c: 5.8, g: 3, m: [["pote (170 g)", 170]] },
  { n: "Iogurte natural Vigor desnatado", kcal: 40, p: 4.1, c: 5.8, g: 0, m: [["pote (170 g)", 170]] },
  { n: "Iogurte grego Danone zero morango", kcal: 62, p: 6, c: 8.5, g: 0, m: [["pote (90 g)", 90]] },
  { n: "Iogurte Corpus Danone morango (desnatado)", kcal: 45, p: 3.8, c: 7, g: 0, m: [["pote (160 g)", 160]] },
  { n: "Iogurte Corpus Danone natural (desnatado)", kcal: 42, p: 4.2, c: 6.2, g: 0, m: [["pote (160 g)", 160]] },
  { n: "Iogurte líquido Dan'Up morango", kcal: 74, p: 2.2, c: 13.8, g: 1.2, l: 1, m: [["garrafa (180 g)", 180], ["garrafa (900 g)", 900]] },
  { n: "Iogurte Activia zero morango", kcal: 48, p: 3.9, c: 7.6, g: 0, m: [["pote (160 g)", 160]] },
  { n: "Iogurte Activia cereais", kcal: 92, p: 3.3, c: 16, g: 1.5, m: [["pote (170 g)", 170]] },
  { n: "Iogurte grego Nestlé zero", kcal: 60, p: 6.2, c: 8, g: 0, m: [["pote (90 g)", 90]] },
  { n: "Iogurte Molico desnatado morango", kcal: 43, p: 4, c: 6.6, g: 0, m: [["pote (160 g)", 160]] },
  { n: "Iogurte Batavo natural integral", kcal: 63, p: 3.8, c: 5.6, g: 3, m: [["pote (170 g)", 170]] },
  { n: "Iogurte Batavo Pense Zero morango", kcal: 46, p: 3.9, c: 7.2, g: 0, m: [["pote (160 g)", 160]] },
  { n: "Iogurte Itambé Fit morango (desnatado)", kcal: 47, p: 3.8, c: 7.5, g: 0, m: [["pote (170 g)", 170]] },
  { n: "Iogurte Itambé Nolac sem lactose", kcal: 70, p: 3.5, c: 10, g: 1.8, m: [["garrafa (170 g)", 170]] },
  { n: "Iogurte Verde Campo Natural Whey 23g proteínas", kcal: 64, p: 9.2, c: 5.5, g: 0.4, l: 1, m: [["garrafa (250 g)", 250]] },
  { n: "Iogurte skyr Verde Campo tradicional", kcal: 66, p: 9, c: 6.8, g: 0.2, m: [["pote (130 g)", 130]] },
  { n: "Iogurte LacFree Verde Campo sem lactose", kcal: 58, p: 4, c: 6.5, g: 1.5, l: 1, m: [["garrafa (250 g)", 250]] },
  { n: "Iogurte Nestlé Grego Prote+ 14g proteínas", kcal: 78, p: 10, c: 8.5, g: 0.3, m: [["pote (140 g)", 140]] },
  { n: "Leite Itambé desnatado", kcal: 34, p: 3.1, c: 4.8, g: 0, l: 1, m: [["copo (200 ml)", 200]] },
  { n: "Leite Itambé semidesnatado", kcal: 44, p: 3, c: 4.7, g: 1.2, l: 1, m: [["copo (200 ml)", 200]] },
  { n: "Leite Piracanjuba zero lactose integral", kcal: 60, p: 3, c: 4.7, g: 3.2, l: 1, m: [["copo (200 ml)", 200]] },
  { n: "Leite Elegê integral", kcal: 60, p: 3, c: 4.7, g: 3.2, l: 1, m: [["copo (200 ml)", 200]] },
  { n: "Leite Jussara integral", kcal: 61, p: 3.1, c: 4.8, g: 3.3, l: 1, m: [["copo (200 ml)", 200]] },

  // ---- Leite: o resto das marcas ----
  // Aqui vale dizer o que a lista NÃO é: um levantamento de rótulo marca a
  // marca. Leite de caixinha não varia por marca — varia por teor de gordura,
  // que é o que a lei fixa. Integral é no mínimo 3% de gordura, semidesnatado
  // fica entre 0,6% e 2,9%, desnatado no máximo 0,5%, e o resto (proteína e
  // lactose) é o mesmo leite de vaca em todas elas. Por isso os valores novos
  // se repetem entre marcas: não é preguiça, é que o produto é o mesmo.
  //
  // As entradas mais antigas desta lista ficaram com o número que eu havia
  // anotado do rótulo de cada uma, e por isso aparecem com 33, 35 ou 36 kcal
  // no desnatado em vez de um valor único. Não uniformizei: três kcal em cem
  // mililitros não mudam decisão nenhuma, e sobrescrever rótulo com média é
  // trocar informação por arrumação.
  //
  // Quem muda de verdade é a classe. O copo de 200 ml vai de 66 kcal no
  // integral a 46 no semidesnatado e 33 no desnatado — metade da caloria some
  // entre o primeiro e o último, e toda ela é gordura.
  //
  // Xandô e Fazenda Bela Vista são leite tipo A de garrafa, não UHT: vêm de
  // uma fazenda só, são pasteurizados sem padronizar a gordura para baixo, e
  // por isso o integral delas fica um pouco acima do de caixinha. Os sites de
  // varejo publicam a tabela deles com erro grosseiro — a mesma garrafa
  // aparece com 64 e com 124 kcal porque alguém rotulou a coluna de 100 ml
  // como se fosse de 200. Os valores aqui saem do teor de gordura declarado.
  { n: "Leite semidesnatado Piracanjuba", kcal: 46, p: 3.2, c: 4.8, g: 1.5, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite semidesnatado Parmalat", kcal: 46, p: 3.2, c: 4.8, g: 1.5, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite semidesnatado Tirol", kcal: 46, p: 3.2, c: 4.8, g: 1.5, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite desnatado Tirol", kcal: 33, p: 3.2, c: 4.7, g: 0.2, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite semidesnatado Jussara", kcal: 46, p: 3.2, c: 4.8, g: 1.5, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite desnatado Jussara", kcal: 33, p: 3.2, c: 4.7, g: 0.2, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite integral Shefa", kcal: 61, p: 3.2, c: 4.7, g: 3.3, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite semidesnatado Shefa", kcal: 46, p: 3.2, c: 4.8, g: 1.5, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite desnatado Shefa", kcal: 33, p: 3.2, c: 4.7, g: 0.2, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite integral Camponesa", kcal: 61, p: 3.2, c: 4.7, g: 3.3, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite semidesnatado Camponesa", kcal: 46, p: 3.2, c: 4.8, g: 1.5, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite desnatado Camponesa", kcal: 33, p: 3.2, c: 4.7, g: 0.2, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite integral Betânia", kcal: 61, p: 3.2, c: 4.7, g: 3.3, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite semidesnatado Betânia", kcal: 46, p: 3.2, c: 4.8, g: 1.5, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite desnatado Betânia", kcal: 33, p: 3.2, c: 4.7, g: 0.2, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite integral Cemil", kcal: 61, p: 3.2, c: 4.7, g: 3.3, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite semidesnatado Cemil", kcal: 46, p: 3.2, c: 4.8, g: 1.5, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite desnatado Cemil", kcal: 33, p: 3.2, c: 4.7, g: 0.2, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite integral Líder", kcal: 61, p: 3.2, c: 4.7, g: 3.3, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite semidesnatado Líder", kcal: 46, p: 3.2, c: 4.8, g: 1.5, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite desnatado Líder", kcal: 33, p: 3.2, c: 4.7, g: 0.2, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite integral Frimesa", kcal: 61, p: 3.2, c: 4.7, g: 3.3, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite semidesnatado Frimesa", kcal: 46, p: 3.2, c: 4.8, g: 1.5, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite desnatado Frimesa", kcal: 33, p: 3.2, c: 4.7, g: 0.2, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite integral Danby", kcal: 61, p: 3.2, c: 4.7, g: 3.3, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite semidesnatado Danby", kcal: 46, p: 3.2, c: 4.8, g: 1.5, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite desnatado Danby", kcal: 33, p: 3.2, c: 4.7, g: 0.2, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite integral Leitíssimo", kcal: 61, p: 3.2, c: 4.7, g: 3.3, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite semidesnatado Leitíssimo", kcal: 46, p: 3.2, c: 4.8, g: 1.5, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite desnatado Leitíssimo", kcal: 33, p: 3.2, c: 4.7, g: 0.2, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },

  { n: "Leite tipo A integral Xandô (garrafa)", kcal: 64, p: 3.3, c: 4.6, g: 3.6, l: 1, m: [["copo (200 ml)", 200], ["garrafa (1 L)", 1000]] },
  { n: "Leite tipo A semidesnatado Xandô (garrafa)", kcal: 47, p: 3.3, c: 4.7, g: 1.5, l: 1, m: [["copo (200 ml)", 200], ["garrafa (1 L)", 1000]] },
  { n: "Leite tipo A desnatado Xandô (garrafa)", kcal: 34, p: 3.3, c: 4.7, g: 0.2, l: 1, m: [["copo (200 ml)", 200], ["garrafa (1 L)", 1000]] },
  { n: "Leite tipo A integral Fazenda Bela Vista (garrafa)", kcal: 64, p: 3.3, c: 4.6, g: 3.6, l: 1, m: [["copo (200 ml)", 200], ["garrafa (1 L)", 1000]] },
  { n: "Leite tipo A semidesnatado Fazenda Bela Vista (garrafa)", kcal: 47, p: 3.3, c: 4.7, g: 1.5, l: 1, m: [["copo (200 ml)", 200], ["garrafa (1 L)", 1000]] },
  { n: "Leite tipo A desnatado Fazenda Bela Vista (garrafa)", kcal: 34, p: 3.3, c: 4.7, g: 0.2, l: 1, m: [["copo (200 ml)", 200], ["garrafa (1 L)", 1000]] },

  { n: "Leite tipo A semidesnatado zero lactose Xandô (garrafa)", kcal: 47, p: 3.3, c: 4.7, g: 1.5, l: 1, m: [["copo (200 ml)", 200], ["garrafa (1 L)", 1000]] },
  { n: "Leite tipo A semidesnatado zero lactose Fazenda Bela Vista (garrafa)", kcal: 47, p: 3.3, c: 4.7, g: 1.5, l: 1, m: [["copo (200 ml)", 200], ["garrafa (1 L)", 1000]] },
  { n: "Leite integral zero lactose Italac", kcal: 61, p: 3.2, c: 4.7, g: 3.3, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite integral zero lactose Itambé", kcal: 61, p: 3.2, c: 4.7, g: 3.3, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite integral zero lactose Parmalat", kcal: 61, p: 3.2, c: 4.7, g: 3.3, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite integral zero lactose Elegê", kcal: 61, p: 3.2, c: 4.7, g: 3.3, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite integral zero lactose Shefa", kcal: 61, p: 3.2, c: 4.7, g: 3.3, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite desnatado zero lactose Italac", kcal: 33, p: 3.2, c: 4.7, g: 0.2, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite desnatado zero lactose Piracanjuba", kcal: 33, p: 3.2, c: 4.7, g: 0.2, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite desnatado zero lactose Parmalat", kcal: 33, p: 3.2, c: 4.7, g: 0.2, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Bebida de soja Ades original", kcal: 40, p: 2.4, c: 3.5, g: 1.8, l: 1, m: [["copo (200 ml)", 200], ["caixinha (200 ml)", 200]] },
  { n: "Bebida de soja Ades maçã", kcal: 43, p: 0.6, c: 9.8, g: 0.3, l: 1, m: [["caixinha (200 ml)", 200]] },
  { n: "Bebida vegetal Naveia (aveia) original", kcal: 45, p: 0.8, c: 7.5, g: 1.4, l: 1, m: [["copo (200 ml)", 200]] },
  { n: "Bebida vegetal A Tal da Castanha original", kcal: 35, p: 0.7, c: 3.5, g: 2, l: 1, m: [["copo (200 ml)", 200]] },
  { n: "Bebida de amêndoas Silk original", kcal: 24, p: 0.5, c: 3, g: 1.1, l: 1, m: [["copo (200 ml)", 200]] },
  { n: "Queijo cottage Verde Campo", kcal: 95, p: 12, c: 3.5, g: 3.5, m: [["colher de sopa (30 g)", 30], ["pote (200 g)", 200]] },
  { n: "Queijo cottage Tirolez", kcal: 98, p: 11.5, c: 3.8, g: 4, m: [["colher de sopa (30 g)", 30]] },
  { n: "Ricota fresca Tirolez", kcal: 155, p: 12.5, c: 3.5, g: 10, m: [["fatia (30 g)", 30]] },
  { n: "Queijo minas frescal light Vigor", kcal: 200, p: 18, c: 3.5, g: 13, m: [["fatia (30 g)", 30]] },
  { n: "Queijo coalho Tirolez (espeto)", kcal: 325, p: 22.5, c: 3.2, g: 25.5, m: [["espeto (100 g)", 100], ["fatia (30 g)", 30]] },
  { n: "Queijo provolone Tirolez", kcal: 370, p: 25, c: 2, g: 29.5, m: [["fatia (20 g)", 20]] },
  { n: "Queijo cheddar fatiado Polenghi", kcal: 300, p: 12, c: 6, g: 25, m: [["fatia (18 g)", 18]] },
  { n: "Queijo gorgonzola Tirolez", kcal: 350, p: 20, c: 2.5, g: 29, m: [["fatia (30 g)", 30]] },
  { n: "Requeijão Catupiry light", kcal: 190, p: 10.5, c: 4, g: 15, m: [["colher de sopa (30 g)", 30]] },
  { n: "Cream cheese Danúbio tradicional", kcal: 245, p: 6, c: 4.5, g: 23, m: [["colher de sopa (30 g)", 30]] },
  { n: "Queijo parmesão Faixa Azul (pedaço)", kcal: 440, p: 36, c: 3.5, g: 31.5, m: [["fatia (20 g)", 20], ["colher ralado (10 g)", 10]] },
  { n: "Peito de peru Seara (fatiado)", kcal: 98, p: 16.5, c: 2.6, g: 2.3, m: [["fatia (15 g)", 15]] },
  { n: "Peito de frango Seara (fatiado)", kcal: 102, p: 17, c: 2.4, g: 2.6, m: [["fatia (15 g)", 15]] },
  { n: "Presunto Aurora fatiado", kcal: 122, p: 14, c: 3, g: 5.8, m: [["fatia (15 g)", 15]] },
  { n: "Apresuntado Sadia", kcal: 128, p: 13, c: 4.2, g: 6.8, m: [["fatia (15 g)", 15]] },
  { n: "Mortadela defumada Sadia", kcal: 270, p: 12, c: 3.8, g: 23, m: [["fatia (15 g)", 15]] },
  { n: "Salame hamburguês Ceratti", kcal: 385, p: 24, c: 1.8, g: 31.5, m: [["fatia (10 g)", 10]] },
  { n: "Chester defumado Perdigão (fatiado)", kcal: 105, p: 15.5, c: 3, g: 3.4, m: [["fatia (15 g)", 15]] },
  { n: "Pizza congelada Perdigão calabresa", kcal: 255, p: 10, c: 30, g: 10.5, m: [["fatia (115 g)", 115], ["pizza (460 g)", 460]] },
  { n: "Lasanha de frango Sadia (congelada)", kcal: 130, p: 7, c: 14.5, g: 5, m: [["porção (325 g)", 325]] },
  { n: "Escondidinho de carne seca Seara (congelado)", kcal: 155, p: 8.5, c: 14, g: 7.5, m: [["porção (300 g)", 300]] },
  { n: "Pão de alho Santa Massa tradicional", kcal: 330, p: 7, c: 41, g: 15, m: [["unidade (50 g)", 50]] },
  { n: "Hambúrguer Maturatta Friboi (grelhado)", kcal: 270, p: 17, c: 1.5, g: 22, m: [["unidade (100 g)", 100]] },
  { n: "Empanado Seara crocante", kcal: 255, p: 12.5, c: 17.5, g: 14.5, m: [["unidade (20 g)", 20]] },
  { n: "Tirinhas de frango empanadas Sadia", kcal: 245, p: 14, c: 16, g: 13.5, m: [["unidade (25 g)", 25]] },
  { n: "Polenta congelada Seara (frita)", kcal: 180, p: 2.5, c: 27, g: 6.5, m: [["porção (100 g)", 100]] },
  { n: "Biscoito de leite Piraquê", kcal: 445, p: 8.5, c: 74, g: 12.5, m: [["unidade (7 g)", 7]] },
  { n: "Biscoito maisena Piraquê", kcal: 438, p: 8, c: 76, g: 11, m: [["unidade (6 g)", 6]] },
  { n: "Wafer Piraquê chocolate", kcal: 505, p: 5.5, c: 63, g: 26, m: [["porção 3 un (30 g)", 30]] },
  { n: "Biscoito Treloso recheado chocolate (Vitarella)", kcal: 470, p: 5, c: 70, g: 18.5, m: [["unidade (13 g)", 13]] },
  { n: "Cookie NesFit cacau e castanhas", kcal: 450, p: 8, c: 64, g: 17, m: [["porção 3 un (30 g)", 30]] },
  { n: "Biscoito Belvita mel e cacau", kcal: 440, p: 8, c: 68, g: 14, m: [["pacote 3 un (25 g)", 25]] },
  { n: "Biscoito Bauducco leite", kcal: 445, p: 8, c: 74, g: 12.5, m: [["unidade (6 g)", 6]] },
  { n: "Biscoito Trakinas chocolate", kcal: 485, p: 5, c: 67, g: 21, m: [["unidade (13 g)", 13]] },
  { n: "Biscoito Piraquê água e sal integral", kcal: 420, p: 11, c: 68, g: 11, m: [["unidade (7 g)", 7]] },
  { n: "Torrada integral Bauducco", kcal: 400, p: 13, c: 70, g: 7.5, m: [["unidade (8 g)", 8]] },
  { n: "Chocolate Bis Xtra", kcal: 505, p: 5.5, c: 61, g: 26.5, m: [["unidade (45 g)", 45]] },
  { n: "Chocolate Trento chocolate", kcal: 520, p: 6, c: 60, g: 28, m: [["unidade (32 g)", 32]] },
  { n: "Chocolate Trento branco", kcal: 530, p: 6, c: 59, g: 29.5, m: [["unidade (32 g)", 32]] },
  { n: "Chocolate Hershey's ao leite", kcal: 530, p: 7, c: 58, g: 30, m: [["barra (82 g)", 82], ["quadrado (10 g)", 10]] },
  { n: "Chocolate Hershey's aerado ao leite", kcal: 545, p: 6.5, c: 57, g: 32, m: [["barra (85 g)", 85]] },
  { n: "Chocolate Baton branco (Garoto)", kcal: 550, p: 6, c: 58, g: 32, m: [["unidade (16 g)", 16]] },
  { n: "Chocolate Lollo (Nestlé)", kcal: 440, p: 4, c: 66, g: 17.5, m: [["unidade (28 g)", 28]] },
  { n: "Chocolate Garoto ao leite (barra)", kcal: 540, p: 6.5, c: 58.5, g: 30.5, m: [["barra (80 g)", 80], ["quadrado (10 g)", 10]] },
  { n: "Chocolate Tortuguita ao leite (Arcor)", kcal: 535, p: 5.5, c: 60, g: 30, m: [["unidade (18 g)", 18]] },
  { n: "Chocolate Lacta Oreo (barra)", kcal: 525, p: 6, c: 61, g: 28, m: [["barra (87 g)", 87], ["quadrado (11 g)", 11]] },
  { n: "Salgadinho Cebolitos", kcal: 495, p: 7, c: 62, g: 24, m: [["pacote (48 g)", 48]] },
  { n: "Salgadinho Baconzitos", kcal: 505, p: 6.5, c: 60, g: 26, m: [["pacote (48 g)", 48]] },
  { n: "Salgadinho Stiksy (Elma Chips)", kcal: 470, p: 7, c: 66, g: 19, m: [["pacote (48 g)", 48]] },
  { n: "Salgadinho Doritos Dinamita", kcal: 495, p: 6.5, c: 61, g: 24.5, m: [["pacote (55 g)", 55]] },
  { n: "Salgadinho Cheetos onda requeijão", kcal: 485, p: 6.5, c: 61, g: 23, m: [["pacote (45 g)", 45]] },
  { n: "Salgadinho Yokitos queijo", kcal: 480, p: 6, c: 63, g: 22, m: [["pacote (50 g)", 50]] },
  { n: "Batata Ruffles Sensações páprica picante", kcal: 515, p: 6, c: 53, g: 31, m: [["pacote (45 g)", 45]] },
  { n: "Amendoim crocante Yoki", kcal: 465, p: 14.5, c: 56, g: 20, m: [["punhado (30 g)", 30]] },
  { n: "Cereal Moça Flakes (Nestlé)", kcal: 390, p: 6, c: 86, g: 2, m: [["porção (30 g)", 30]] },
  { n: "Cereal Snow Flakes (Nestlé)", kcal: 385, p: 6, c: 87, g: 1, m: [["porção (30 g)", 30]] },
  { n: "Neston 3 cereais (Nestlé)", kcal: 380, p: 9, c: 80, g: 2.5, m: [["colher de sopa (15 g)", 15]] },
  { n: "Granola Jasmine tradicional", kcal: 425, p: 10.5, c: 64, g: 13.5, m: [["porção (40 g)", 40]] },
  { n: "Granola Kobber tradicional", kcal: 420, p: 9.5, c: 66, g: 12.5, m: [["porção (40 g)", 40]] },
  { n: "Barra Grego Bar Vigor morango", kcal: 380, p: 20, c: 45, g: 13, m: [["unidade (40 g)", 40]] },
  // Barra YoPRO, que a Nutrata fabrica para a Danone — o pacote traz as duas
  // marcas, e por isso as duas estão no nome. Rótulo da unidade de 55 g: 229
  // kcal, 15 g de proteína, 15 g de carboidrato (5 deles fibra) e 11 g de
  // gordura.
  //
  // O que estava aqui dava 204 kcal e 17,6 g de proteína na mesma barra —
  // perfil de uma barra de 32% de proteína, que esta não é. A frente do pacote
  // diz 15 g, e é o rótulo que manda.
  //
  // A soma de Atwater fica ~4% ABAIXO da caloria declarada, e não acima como
  // de costume. Deixei como está: é o rótulo, e remendar para fechar seria
  // inventar um carboidrato que a tabela não declara.
  { n: "Barra de proteína YoPRO Nutrata chocolate (15 g de proteína, 55 g)", kcal: 416, p: 27.3, c: 27.3, g: 20, m: [["unidade (55 g)", 55]] },
  { n: "Barra Supino Zero banana com chocolate", kcal: 330, p: 4, c: 65, g: 7, m: [["unidade (24 g)", 24]] },
  { n: "Barra Nutry castanhas com chocolate", kcal: 435, p: 7, c: 60, g: 18, m: [["unidade (22 g)", 22]] },
  { n: "Maionese Quero tradicional", kcal: 355, p: 0.5, c: 5, g: 36.5, m: [["colher de sopa (12 g)", 12]] },
  { n: "Maionese Soya", kcal: 358, p: 0.6, c: 4.8, g: 37, m: [["colher de sopa (12 g)", 12]] },
  { n: "Molho barbecue Heinz", kcal: 155, p: 1, c: 36, g: 0.3, m: [["colher de sopa (15 g)", 15]] },
  { n: "Mostarda amarela Heinz", kcal: 95, p: 4.8, c: 8.5, g: 4.5, m: [["colher de sopa (12 g)", 12]] },
  { n: "Molho shoyu Kikkoman", kcal: 70, p: 8.5, c: 8, g: 0, l: 1, m: [["colher de sopa (15 ml)", 15]] },
  { n: "Azeite Borges extravirgem", kcal: 900, p: 0, c: 0, g: 100, l: 1, m: [["colher de sopa (13 ml)", 13]] },
  { n: "Óleo composto Salada (Cargill)", kcal: 900, p: 0, c: 0, g: 100, l: 1, m: [["colher de sopa (13 ml)", 13]] },
  { n: "Milho verde em conserva Quero (escorrido)", kcal: 90, p: 3, c: 16, g: 1.8, m: [["colher de sopa (25 g)", 25], ["lata escorrida (170 g)", 170]] },
  { n: "Ervilha em conserva Quero (escorrida)", kcal: 75, p: 4.5, c: 12, g: 0.5, m: [["colher de sopa (25 g)", 25]] },
  { n: "Atum ralado Gomes da Costa em óleo (escorrido)", kcal: 190, p: 26, c: 0, g: 9, m: [["lata escorrida (120 g)", 120], ["colher de sopa (20 g)", 20]] },
  { n: "Atum sólido Gomes da Costa ao natural (escorrido)", kcal: 100, p: 23.5, c: 0, g: 0.8, m: [["lata escorrida (120 g)", 120]] },
  { n: "Sardinha Gomes da Costa em óleo (escorrida)", kcal: 215, p: 24, c: 0, g: 13, m: [["lata (84 g escorrida)", 84]] },
  { n: "Sardinha Coqueiro com molho de tomate", kcal: 165, p: 17.5, c: 2.5, g: 9.5, m: [["lata (125 g)", 125]] },
  { n: "Picolé Kibon Eskibon clássico", kcal: 330, p: 4.5, c: 35, g: 19.5, m: [["unidade (44 g)", 44]] },
  { n: "Picolé Kibon Tablito", kcal: 350, p: 4.5, c: 38, g: 20, m: [["unidade (48 g)", 48]] },
  { n: "Picolé Fruttare coco (Kibon)", kcal: 155, p: 1, c: 24, g: 6, m: [["unidade (60 g)", 60]] },
  { n: "Sorvete Nestlé Mega clássico", kcal: 325, p: 4.5, c: 32, g: 20.5, m: [["unidade (68 g)", 68]] },
  { n: "Sorvete La Frutta morango (Nestlé)", kcal: 100, p: 0, c: 25, g: 0, m: [["unidade (60 g)", 60]] },
  { n: "McFlurry Ovomaltine (McDonald's)", kcal: 320, p: 6, c: 45, g: 12.5, m: [["unidade (155 g)", 155]] },
  { n: "Casquinha mista (McDonald's)", kcal: 165, p: 4, c: 27, g: 4.5, m: [["unidade (90 g)", 90]] },
  { n: "Torta de maçã (McDonald's)", kcal: 300, p: 3, c: 40, g: 14, m: [["unidade (85 g)", 85]] },
  // ---- Expansão 3: máxima cobertura de marcas ----

  // Iogurtes que faltavam (Batavo desnatado, Fazenda e outros)
  { n: "Iogurte Batavo natural desnatado", kcal: 41, p: 4, c: 6, g: 0, m: [["pote (170 g)", 170]] },
  { n: "Iogurte Batavo Pense Zero natural", kcal: 43, p: 4.2, c: 6.4, g: 0, m: [["pote (160 g)", 160]] },
  { n: "Iogurte líquido Batavo desnatado morango", kcal: 40, p: 2.4, c: 7.4, g: 0, l: 1, m: [["copo (200 ml)", 200], ["garrafa (850 g)", 850]] },
  { n: "Iogurte natural integral Fazenda Bela Vista", kcal: 65, p: 3.9, c: 5.5, g: 3.2, m: [["pote (170 g)", 170], ["pote (500 g)", 500]] },
  { n: "Iogurte natural desnatado Fazenda Bela Vista", kcal: 42, p: 4.1, c: 6.1, g: 0, m: [["pote (170 g)", 170], ["pote (500 g)", 500]] },
  { n: "Iogurte natural Tirol integral", kcal: 62, p: 3.7, c: 5.4, g: 3, m: [["pote (170 g)", 170]] },
  { n: "Iogurte natural Tirol desnatado", kcal: 40, p: 3.9, c: 6, g: 0, m: [["pote (170 g)", 170]] },
  { n: "Iogurte natural Frimesa integral", kcal: 64, p: 3.6, c: 5.8, g: 3.1, m: [["pote (170 g)", 170]] },
  { n: "Iogurte natural Piracanjuba integral", kcal: 63, p: 3.8, c: 5.5, g: 3, m: [["pote (170 g)", 170]] },
  { n: "Iogurte natural Piracanjuba desnatado", kcal: 41, p: 4, c: 6.1, g: 0, m: [["pote (170 g)", 170]] },
  { n: "Iogurte grego Danone tradicional", kcal: 122, p: 3.1, c: 17.5, g: 4.4, m: [["pote (90 g)", 90], ["pote (100 g)", 100]] },
  { n: "Iogurte grego Danone light", kcal: 62, p: 4.4, c: 9.5, g: 0.4, m: [["pote (90 g)", 90]] },
  { n: "Iogurte Danoninho morango", kcal: 106, p: 2.9, c: 14.5, g: 3.9, m: [["unidade (40 g)", 40], ["bandeja (360 g)", 360]] },
  { n: "Iogurte Chamyto (Nestlé)", kcal: 74, p: 1.7, c: 14.6, g: 1, l: 1, m: [["frasco (80 g)", 80]] },
  { n: "Leite fermentado Yakult", kcal: 73, p: 1.2, c: 16.5, g: 0, l: 1, m: [["frasco (80 ml)", 80]] },
  { n: "Leite fermentado Yakult 40 light", kcal: 43, p: 1.3, c: 9.3, g: 0, l: 1, m: [["frasco (80 ml)", 80]] },
  { n: "Iogurte Nesfit aveia e banana (Nestlé)", kcal: 55, p: 4.3, c: 8.2, g: 0.5, l: 1, m: [["garrafa (170 g)", 170]] },
  { n: "Iogurte Vigor Simples natural integral", kcal: 66, p: 4.1, c: 5.3, g: 3.3, m: [["pote (140 g)", 140]] },
  { n: "Iogurte Vigor Simples natural desnatado", kcal: 43, p: 4.4, c: 6.2, g: 0, m: [["pote (140 g)", 140]] },
  { n: "Iogurte natural Nestlé integral", kcal: 64, p: 3.9, c: 5.5, g: 3.1, m: [["pote (160 g)", 160]] },
  { n: "Iogurte natural Nestlé desnatado", kcal: 42, p: 4.1, c: 6.2, g: 0, m: [["pote (160 g)", 160]] },
  { n: "Iogurte Paulista natural integral", kcal: 63, p: 3.7, c: 5.6, g: 3, m: [["pote (170 g)", 170]] },

  // Leites (mais marcas)
  { n: "Leite integral Parmalat", kcal: 60, p: 3.2, c: 4.7, g: 3.2, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite desnatado Parmalat", kcal: 35, p: 3.3, c: 4.9, g: 0, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },

  // Linha Parmalat Fit. A caixinha grande diz "Parmalat FIT" e, embaixo, qual
  // das sublinhas é — WheyFit (15 g de proteína) ou FlexForce (23 g, sendo 8 g
  // de colágeno). Os dois nomes estão aqui porque é assim que a embalagem se
  // apresenta, e porque sem o "Fit" solto quem digitava "parmalat fit" não
  // achava nada: "fit" não é prefixo de "wheyfit".
  //
  // WheyFit pronto: zero lactose e zero açúcar adicionado, e o rótulo do
  // chocolate traz 146 kcal, 14 g de carboidrato e 3 g de gordura na caixinha.
  { n: "Bebida láctea Parmalat Fit WheyFit chocolate (15 g de proteína, zero lactose)", kcal: 58, p: 6, c: 5.6, g: 1.2, l: 1, m: [["caixinha (250 ml)", 250]] },
  { n: "Bebida láctea Parmalat Fit WheyFit baunilha (15 g de proteína, zero lactose)", kcal: 58, p: 6, c: 5.6, g: 1.2, l: 1, m: [["caixinha (250 ml)", 250]] },
  { n: "Bebida láctea Parmalat Fit WheyFit morango (15 g de proteína, zero lactose)", kcal: 58, p: 6, c: 5.6, g: 1.2, l: 1, m: [["caixinha (250 ml)", 250]] },

  // FlexForce: a caixinha de 23 g de proteína, das quais 8 g são colágeno
  // hidrolisado. Os 162 kcal declarados na caixinha fecham em Atwater com 0,3%
  // de diferença (9,2 · 4 + 4,8 · 4 + 1,0 · 9 = 64,6 contra 64,8 por 100 ml),
  // o que é assinatura de rótulo, não de chute.
  //
  // Um aviso que o número não dá: colágeno é proteína incompleta, pobre em
  // triptofano e sem os aminoácidos que puxam a síntese muscular. Para contar
  // proteína do dia ele entra; para construir músculo, os 8 g valem menos que
  // os 15 g de soro ao lado deles.
  { n: "Bebida láctea Parmalat Fit FlexForce chocolate (23 g de proteína, 8 g de colágeno)", kcal: 65, p: 9.2, c: 4.8, g: 1, l: 1, m: [["caixinha (250 ml)", 250]] },

  // O pó da mesma linha, em pote de 450 g: 21 g de proteína na dose de 33 g.
  // Só esse par é de rótulo; o resto da composição é estimativa de whey
  // concentrado com o açúcar de fora.
  { n: "Whey protein em pó Parmalat Fit WheyFit chocolate", kcal: 394, p: 63.6, c: 21.2, g: 6, m: [["dose (33 g)", 33], ["pote (450 g)", 450]] },
  { n: "Whey protein em pó Parmalat Fit WheyFit morango", kcal: 394, p: 63.6, c: 21.2, g: 6, m: [["dose (33 g)", 33], ["pote (450 g)", 450]] },

  // Iogurte Parmalat Fit: a terceira sublinha, e a única em pote de colher —
  // as outras duas são caixinha e pó. Copo de 120 g com 10 g de proteína,
  // zero lactose, zero açúcar adicionado e baixo em gorduras totais.
  // Valores da tabela publicada pela própria Parmalat para o copo de 120 g
  // (tradicional e morango 75 kcal, coco 77), convertidos para 100 g. As três
  // fecham em Atwater com menos de 0,5% de folga, assinatura de rótulo.
  //
  // Cuidado com tabela de loja aqui: uma delas publica 61 kcal / C 4,8 /
  // P 8,3 sob o título "porção de 120 g" — esses são os valores por 100 g da
  // própria Parmalat, mostrados com a unidade errada.
  { n: "Iogurte Parmalat Fit tradicional (10 g de proteína, zero lactose)", kcal: 62.5, p: 8.3, c: 5, g: 1, m: [["copo (120 g)", 120]] },
  { n: "Iogurte Parmalat Fit morango (10 g de proteína, zero lactose)", kcal: 62.5, p: 8.3, c: 5, g: 1, m: [["copo (120 g)", 120]] },
  { n: "Iogurte Parmalat Fit coco (10 g de proteína, zero lactose)", kcal: 64.2, p: 8.3, c: 5, g: 1.2, m: [["copo (120 g)", 120]] },

  // Linha Itambé Protein (a caixinha também é vendida como "Itambé Whey", e o
  // nome mudou sem o produto mudar — por isso os dois estão no nome daqui).
  // São 15 g de proteína na caixinha de 250 ml, zero lactose e zero açúcar
  // adicionado: o açúcar que aparece na tabela é o do próprio leite, já
  // quebrado pela lactase. A caixa traz "nova fórmula", e circulam na internet
  // duas tabelas diferentes para o chocolate — 118 e 138 kcal na caixinha.
  // Fiquei com a segunda porque é a que fecha em Atwater (6 · 4 + 5,6 · 4 +
  // 1,0 · 9 = 55,4 contra 55 declaradas); a de 118 kcal erra por 4%, que é a
  // cara de tabela transcrita errado. A baunilha é mais magra de verdade.
  { n: "Itambé Protein chocolate (bebida láctea whey, 15 g de proteína, zero lactose)", kcal: 55, p: 6, c: 5.6, g: 1, l: 1, m: [["caixinha (250 ml)", 250]] },
  { n: "Itambé Protein baunilha (bebida láctea whey, 15 g de proteína, zero lactose)", kcal: 44, p: 6, c: 3.5, g: 0.7, l: 1, m: [["caixinha (250 ml)", 250]] },
  { n: "Itambé Protein morango (bebida láctea whey, 15 g de proteína, zero lactose)", kcal: 55, p: 6, c: 5.6, g: 1, l: 1, m: [["caixinha (250 ml)", 250]] },

  // O pó da mesma marca, pote de 450 g: 21 g de proteína na dose, que é de
  // 33 g no chocolate e 31 g nos outros dois — por isso o chocolate rende
  // menos por 100 g.
  { n: "Whey protein em pó Itambé chocolate", kcal: 369.7, p: 63.6, c: 15.2, g: 6.1, m: [["dose (33 g)", 33], ["pote (450 g)", 450]] },
  { n: "Whey protein em pó Itambé baunilha", kcal: 406.5, p: 67.7, c: 19.4, g: 6.5, m: [["dose (31 g)", 31], ["pote (450 g)", 450]] },
  { n: "Whey protein em pó Itambé morango", kcal: 406.5, p: 67.7, c: 19.4, g: 6.5, m: [["dose (31 g)", 31], ["pote (450 g)", 450]] },
  { n: "Leite integral Italac", kcal: 60, p: 3.2, c: 4.7, g: 3.2, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite desnatado Italac", kcal: 36, p: 3.3, c: 4.9, g: 0.1, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite semidesnatado Italac", kcal: 45, p: 3.2, c: 4.8, g: 1.3, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite integral Tirol", kcal: 61, p: 3.2, c: 4.7, g: 3.3, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite Ninho integral líquido (Nestlé)", kcal: 71, p: 3.5, c: 5.4, g: 4, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Leite em pó Ninho integral (Nestlé)", kcal: 497, p: 25.4, c: 39.2, g: 26.9, m: [["colher de sopa (13 g)", 13], ["porção (26 g)", 26]] },
  { n: "Leite em pó Molico desnatado (Nestlé)", kcal: 357, p: 34, c: 52, g: 0.9, m: [["colher de sopa (10 g)", 10], ["porção (20 g)", 20]] },
  { n: "Leite em pó Italac integral", kcal: 481, p: 24, c: 40, g: 25, m: [["colher de sopa (13 g)", 13]] },
  { n: "Composto lácteo Ninho Forti+ (Nestlé)", kcal: 464, p: 20, c: 46, g: 21, m: [["colher de sopa (13 g)", 13], ["porção (26 g)", 26]] },

  // Requeijões e cremes
  { n: "Requeijão cremoso Vigor tradicional", kcal: 257, p: 9.7, c: 3, g: 23, m: [["colher de sopa (30 g)", 30]] },
  { n: "Requeijão cremoso Vigor light", kcal: 177, p: 11, c: 5.3, g: 12.7, m: [["colher de sopa (30 g)", 30]] },
  { n: "Requeijão cremoso Catupiry", kcal: 253, p: 8.7, c: 3.3, g: 23, m: [["colher de sopa (30 g)", 30]] },
  { n: "Requeijão cremoso Itambé", kcal: 250, p: 9, c: 3.3, g: 22.7, m: [["colher de sopa (30 g)", 30]] },
  { n: "Requeijão cremoso Tirolez", kcal: 240, p: 9.3, c: 3, g: 21.7, m: [["colher de sopa (30 g)", 30]] },
  { n: "Requeijão cremoso Danúbio light", kcal: 173, p: 10.7, c: 5.7, g: 12, m: [["colher de sopa (30 g)", 30]] },

  // Laticínio Scala (Sacramento-MG). Só o requeijão cremoso tem rótulo
  // publicado: 266 kcal / P 10 / C 0,8 / G 25 por 100 g, e a porção de 30 g
  // fecha nos 80 kcal da embalagem. Os queijos, o cream cheese e a manteiga da
  // marca são estimativa por categoria e por isso moram em curados.mjs, que o
  // app rotula como estimativa — aqui ficaria marcado como rótulo, e não é.
  { n: "Requeijão cremoso Scala", kcal: 266, p: 10, c: 0.8, g: 25, m: [["colher de sopa (30 g)", 30], ["pote (200 g)", 200]] },
  { n: "Requeijão cremoso Scala zero lactose", kcal: 266, p: 10, c: 0.8, g: 25, m: [["colher de sopa (30 g)", 30], ["pote (200 g)", 200]] },
  { n: "Requeijão cremoso Scala reduzido em gorduras e calorias", kcal: 180, p: 11, c: 4, g: 13, m: [["colher de sopa (30 g)", 30], ["pote (200 g)", 200]] },
  { n: "Requeijão cremoso Scala linha profissional (bisnaga)", kcal: 266, p: 10, c: 0.8, g: 25, m: [["colher de sopa (30 g)", 30], ["bisnaga (1,5 kg)", 1500]] },
  { n: "Cream cheese Philadelphia original", kcal: 253, p: 5.7, c: 6, g: 23, m: [["colher de sopa (30 g)", 30]] },
  { n: "Cream cheese Philadelphia light", kcal: 177, p: 8, c: 6.7, g: 13, m: [["colher de sopa (30 g)", 30]] },
  { n: "Creme de leite Nestlé (lata)", kcal: 217, p: 2.4, c: 4.5, g: 20.9, m: [["colher de sopa (15 g)", 15], ["lata (300 g)", 300]] },
  { n: "Creme de leite Itambé (caixinha)", kcal: 193, p: 2.3, c: 4.3, g: 18.3, m: [["colher de sopa (15 g)", 15], ["caixa (200 g)", 200]] },
  { n: "Leite condensado Moça (Nestlé)", kcal: 313, p: 7.2, c: 57, g: 6.2, m: [["colher de sopa (20 g)", 20], ["lata (395 g)", 395]] },
  { n: "Leite condensado Italac", kcal: 310, p: 6.8, c: 57.5, g: 6, m: [["colher de sopa (20 g)", 20], ["caixa (395 g)", 395]] },
  { n: "Leite condensado Moça zero lactose (Nestlé)", kcal: 315, p: 7, c: 58, g: 6.2, m: [["colher de sopa (20 g)", 20]] },

  // Manteigas e margarinas
  { n: "Manteiga Aviação com sal", kcal: 733, p: 0.7, c: 0, g: 81.3, m: [["colher de chá (10 g)", 10], ["ponta de faca (5 g)", 5]] },
  { n: "Manteiga Président com sal", kcal: 745, p: 0.7, c: 0.7, g: 82, m: [["colher de chá (10 g)", 10], ["ponta de faca (5 g)", 5]] },
  { n: "Manteiga Itambé com sal", kcal: 724, p: 0.5, c: 0, g: 80, m: [["colher de chá (10 g)", 10], ["ponta de faca (5 g)", 5]] },
  { n: "Margarina Qualy com sal", kcal: 540, p: 0, c: 0, g: 60, m: [["colher de chá (10 g)", 10], ["ponta de faca (5 g)", 5]] },
  { n: "Margarina Qualy light", kcal: 333, p: 0, c: 0, g: 37, m: [["colher de chá (10 g)", 10], ["ponta de faca (5 g)", 5]] },
  { n: "Margarina Delícia com sal", kcal: 540, p: 0, c: 0, g: 60, m: [["colher de chá (10 g)", 10]] },
  { n: "Margarina Doriana com sal", kcal: 533, p: 0, c: 0, g: 59, m: [["colher de chá (10 g)", 10]] },
  { n: "Creme vegetal Becel original", kcal: 387, p: 0, c: 0, g: 43, m: [["colher de chá (10 g)", 10]] },

  // Pães de forma e bisnaguinhas
  { n: "Pão de forma Wickbold tradicional", kcal: 253, p: 8.4, c: 47, g: 3, m: [["fatia (25 g)", 25], ["2 fatias (50 g)", 50]] },
  { n: "Pão de forma integral Wickbold grãos", kcal: 244, p: 10, c: 42, g: 4, m: [["fatia (25 g)", 25], ["2 fatias (50 g)", 50]] },
  { n: "Pão Wickbold Vita Fibras zero açúcar", kcal: 216, p: 10.4, c: 40, g: 1.6, m: [["fatia (25 g)", 25], ["2 fatias (50 g)", 50]] },
  { n: "Pão de forma Pullman tradicional", kcal: 260, p: 8, c: 48, g: 3.6, m: [["fatia (25 g)", 25], ["2 fatias (50 g)", 50]] },
  { n: "Pão de forma integral Pullman", kcal: 240, p: 9.6, c: 43, g: 3, m: [["fatia (25 g)", 25], ["2 fatias (50 g)", 50]] },

  // Linha Artesano: a fatia é bem mais grossa que a do pão de forma comum. O
  // rótulo declara porção de 50 g valendo UMA FATIA E MEIA, o que põe a fatia em
  // 33 g — contra os 25 g da linha tradicional. Trocar um pelo outro na conta
  // erra em um terço, que é o motivo de ela ter entrada própria.
  { n: "Pão de forma Pullman Artesano original", kcal: 250, p: 9.4, c: 48.5, g: 2.4, m: [["fatia (33 g)", 33], ["2 fatias (66 g)", 66], ["porção do rótulo (50 g)", 50]] },
  { n: "Pão de forma Pullman Artesano integral (30% integral)", kcal: 256, p: 10, c: 45, g: 3.5, m: [["fatia (33 g)", 33], ["2 fatias (66 g)", 66], ["porção do rótulo (50 g)", 50]] },
  { n: "Pão de forma Pullman Artesano pão na chapa", kcal: 260, p: 8.5, c: 46, g: 4.5, m: [["fatia (33 g)", 33], ["2 fatias (66 g)", 66], ["porção do rótulo (50 g)", 50]] },
  { n: "Pão de forma Plus Vita tradicional", kcal: 255, p: 8.2, c: 47.5, g: 3.2, m: [["fatia (25 g)", 25]] },
  { n: "Pão de forma Panco tradicional", kcal: 258, p: 8, c: 48, g: 3.4, m: [["fatia (25 g)", 25]] },
  { n: "Pão de forma Seven Boys tradicional", kcal: 262, p: 8, c: 49, g: 3.5, m: [["fatia (25 g)", 25]] },
  { n: "Bisnaguinha Pullman", kcal: 300, p: 8, c: 55, g: 5, m: [["unidade (20 g)", 20]] },
  { n: "Bisnaguinha Wickbold leite", kcal: 295, p: 8.5, c: 54, g: 4.5, m: [["unidade (20 g)", 20]] },
  { n: "Pão de hambúrguer Pullman", kcal: 285, p: 8.5, c: 52, g: 4.5, m: [["unidade (50 g)", 50]] },
  { n: "Pão de hot dog Pullman", kcal: 285, p: 8.5, c: 52, g: 4.5, m: [["unidade (50 g)", 50]] },
  { n: "Torrada Bauducco tradicional", kcal: 407, p: 12, c: 73, g: 7.3, m: [["unidade (8 g)", 8], ["3 unidades (24 g)", 24]] },
  { n: "Torrada integral Wickbold", kcal: 393, p: 13.3, c: 70, g: 6, m: [["unidade (8 g)", 8]] },
  { n: "Pão de queijo congelado Forno de Minas", kcal: 293, p: 5.3, c: 34, g: 15, m: [["unidade (20 g)", 20], ["unidade grande (50 g)", 50]] },

  // Bolos, bolachas e biscoitos (mais marcas)
  { n: "Bolinho Ana Maria original (Pullman)", kcal: 390, p: 5, c: 52.5, g: 17.5, m: [["unidade (40 g)", 40]] },
  { n: "Bolinho Ana Maria chocolate (Pullman)", kcal: 385, p: 5.3, c: 51, g: 17, m: [["unidade (40 g)", 40]] },
  { n: "Bolo pronto Bauducco chocolate", kcal: 380, p: 5, c: 55, g: 15, m: [["fatia (60 g)", 60]] },
  { n: "Panettone Bauducco frutas", kcal: 350, p: 6.3, c: 55, g: 11.3, m: [["fatia (80 g)", 80]] },
  { n: "Chocottone Bauducco", kcal: 388, p: 6.3, c: 55, g: 15, m: [["fatia (80 g)", 80]] },
  { n: "Biscoito Passatempo recheado chocolate (Nestlé)", kcal: 480, p: 5.3, c: 70, g: 19.7, m: [["unidade (13 g)", 13], ["porção (30 g)", 30]] },
  { n: "Biscoito Trakinas morango", kcal: 487, p: 4.7, c: 70, g: 20.7, m: [["unidade (13 g)", 13], ["porção (30 g)", 30]] },
  { n: "Biscoito Negresco recheado (Nestlé)", kcal: 470, p: 5, c: 71.7, g: 17.7, m: [["unidade (11 g)", 11], ["porção (30 g)", 30]] },
  { n: "Biscoito Oreo original", kcal: 478, p: 5.2, c: 71, g: 19, m: [["unidade (11 g)", 11], ["3 unidades (33 g)", 33]] },
  { n: "Biscoito Club Social original", kcal: 458, p: 8.3, c: 66.7, g: 17.5, m: [["pacote individual (24 g)", 24]] },
  { n: "Biscoito Cream Cracker Adria", kcal: 440, p: 10, c: 70, g: 13, m: [["unidade (7 g)", 7], ["porção (30 g)", 30]] },
  { n: "Biscoito água e sal Marilan", kcal: 433, p: 10, c: 71.7, g: 11.7, m: [["unidade (7 g)", 7], ["porção (30 g)", 30]] },
  { n: "Biscoito maisena Marilan", kcal: 443, p: 8.3, c: 75, g: 12, m: [["unidade (6 g)", 6], ["porção (30 g)", 30]] },
  { n: "Biscoito recheado Bono chocolate (Nestlé)", kcal: 481, p: 5, c: 69.6, g: 20, m: [["unidade (13 g)", 13], ["porção (30 g)", 30]] },
  { n: "Cookies Toddy chocolate com gotas", kcal: 480, p: 6.7, c: 66.7, g: 20, m: [["unidade (10 g)", 10], ["porção (30 g)", 30]] },
  { n: "Wafer Bauducco chocolate", kcal: 513, p: 5, c: 65, g: 25.6, m: [["3 unidades (30 g)", 30]] },
  { n: "Biscoito polvilho Ki-Delícia", kcal: 453, p: 2.7, c: 68, g: 18, m: [["porção (25 g)", 25]] },

  // Achocolatados e bebidas lácteas
  { n: "Achocolatado em pó Nescau (Nestlé)", kcal: 385, p: 5, c: 80, g: 3, m: [["colher de sopa (10 g)", 10], ["porção (20 g)", 20]] },
  { n: "Achocolatado em pó Toddy original", kcal: 380, p: 5, c: 81, g: 2.5, m: [["colher de sopa (10 g)", 10], ["porção (20 g)", 20]] },
  { n: "Achocolatado em pó Nescau 3.0 menos açúcar", kcal: 370, p: 7.5, c: 72, g: 4, m: [["colher de sopa (10 g)", 10], ["porção (20 g)", 20]] },
  { n: "Toddynho (bebida láctea)", kcal: 90, p: 2, c: 13.5, g: 3, l: 1, m: [["caixinha (200 ml)", 200]] },
  { n: "Nescau Prontinho (bebida láctea)", kcal: 80, p: 2.5, c: 13, g: 2, l: 1, m: [["caixinha (200 ml)", 200]] },
  { n: "Chocolate Milk Itambé (bebida láctea)", kcal: 85, p: 2.4, c: 13.5, g: 2.4, l: 1, m: [["caixinha (200 ml)", 200]] },

  // Sucos e bebidas
  { n: "Suco Del Valle laranja (néctar)", kcal: 47, p: 0.3, c: 11.3, g: 0, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000], ["lata (290 ml)", 290]] },
  { n: "Suco Del Valle uva (néctar)", kcal: 52, p: 0.1, c: 12.7, g: 0, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000], ["lata (290 ml)", 290]] },
  { n: "Suco Del Valle pêssego (néctar)", kcal: 48, p: 0.2, c: 11.7, g: 0, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Suco Natural One laranja 100%", kcal: 45, p: 0.6, c: 10.4, g: 0, l: 1, m: [["copo (200 ml)", 200], ["garrafa (300 ml)", 300], ["garrafa (900 ml)", 900]] },
  { n: "Suco Natural One uva 100%", kcal: 62, p: 0.2, c: 15, g: 0, l: 1, m: [["copo (200 ml)", 200], ["garrafa (300 ml)", 300], ["garrafa (900 ml)", 900]] },
  { n: "Suco Do Bem laranja 100%", kcal: 44, p: 0.6, c: 10.2, g: 0, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Suco Maguary uva (néctar)", kcal: 55, p: 0.1, c: 13.5, g: 0, l: 1, m: [["copo (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Refresco em pó Tang laranja (preparado)", kcal: 15, p: 0, c: 3.7, g: 0, l: 1, m: [["copo (200 ml)", 200]] },
  { n: "Água de coco Kero Coco", kcal: 22, p: 0, c: 5.3, g: 0, l: 1, m: [["copo (200 ml)", 200], ["caixinha (200 ml)", 200], ["caixa (1 L)", 1000]] },
  { n: "Água de coco Sococo", kcal: 21, p: 0, c: 5, g: 0, l: 1, m: [["copo (200 ml)", 200], ["caixinha (200 ml)", 200]] },
  { n: "Isotônico Gatorade limão", kcal: 24, p: 0, c: 6, g: 0, l: 1, m: [["garrafa (500 ml)", 500], ["copo (200 ml)", 200]] },
  { n: "Isotônico Powerade morango", kcal: 24, p: 0, c: 6, g: 0, l: 1, m: [["garrafa (500 ml)", 500]] },
  { n: "Energético Red Bull", kcal: 46, p: 0, c: 11, g: 0, l: 1, m: [["lata (250 ml)", 250], ["lata (355 ml)", 355]] },
  { n: "Energético Red Bull sem açúcar", kcal: 3, p: 0, c: 0, g: 0, l: 1, m: [["lata (250 ml)", 250]] },
  { n: "Energético Monster Energy", kcal: 47, p: 0, c: 12, g: 0, l: 1, m: [["lata (473 ml)", 473]] },
  { n: "Energético Monster Absolutely Zero", kcal: 2, p: 0, c: 0.7, g: 0, l: 1, m: [["lata (473 ml)", 473]] },
  { n: "H2OH! limão", kcal: 9, p: 0, c: 2.2, g: 0, l: 1, m: [["garrafa (500 ml)", 500]] },
  { n: "Chá gelado Lipton pêssego", kcal: 24, p: 0, c: 6, g: 0, l: 1, m: [["copo (200 ml)", 200], ["garrafa (500 ml)", 500]] },
  { n: "Mate Leão natural (garrafa)", kcal: 26, p: 0, c: 6.5, g: 0, l: 1, m: [["copo (200 ml)", 200], ["garrafa (450 ml)", 450]] },
  { n: "Mate Leão zero (garrafa)", kcal: 0, p: 0, c: 0, g: 0, l: 1, m: [["copo (200 ml)", 200], ["garrafa (450 ml)", 450]] },

  // Doces e sobremesas
  { n: "Nutella (creme de avelã)", kcal: 533, p: 6, c: 57.3, g: 30.7, m: [["colher de sopa (15 g)", 15], ["colher de chá (7 g)", 7]] },
  { n: "Doce de leite Itambé", kcal: 307, p: 5.3, c: 60, g: 5.3, m: [["colher de sopa (20 g)", 20]] },
  { n: "Doce de leite Aviação", kcal: 315, p: 5.5, c: 61, g: 5.5, m: [["colher de sopa (20 g)", 20]] },
  { n: "Goiabada Predilecta", kcal: 260, p: 0.5, c: 64, g: 0, m: [["fatia (30 g)", 30]] },
  { n: "Paçoca Amor (Santa Helena)", kcal: 487, p: 12.5, c: 52.5, g: 25, m: [["unidade (16 g)", 16], ["unidade rolha (21 g)", 21]] },
  { n: "Pé de moleque Santa Helena", kcal: 490, p: 12, c: 53, g: 25.5, m: [["unidade (25 g)", 25]] },
  { n: "Amendoim Dori japonês", kcal: 460, p: 14, c: 54, g: 20, m: [["porção (25 g)", 25], ["pacote (70 g)", 70]] },
  { n: "Amendoim Dori sem pele torrado e salgado", kcal: 587, p: 24, c: 20, g: 46, m: [["porção (25 g)", 25]] },
  { n: "Gelatina Royal morango (preparada)", kcal: 60, p: 1.2, c: 14, g: 0, m: [["porção (110 g)", 110]] },
  { n: "Gelatina Royal zero morango (preparada)", kcal: 4, p: 1, c: 0, g: 0, m: [["porção (110 g)", 110]] },
  { n: "Chocolate em pó 50% cacau Mãe Terra", kcal: 380, p: 12, c: 58, g: 12, m: [["colher de sopa (10 g)", 10]] },
  { n: "Cocada branca Santa Helena", kcal: 440, p: 2.5, c: 65, g: 19, m: [["unidade (40 g)", 40]] },

  // Maioneses, ketchups e mostardas
  { n: "Maionese Hellmann's tradicional", kcal: 583, p: 0.8, c: 5, g: 61.7, m: [["colher de sopa (12 g)", 12]] },
  { n: "Maionese Hellmann's light", kcal: 292, p: 0.8, c: 8.3, g: 27.5, m: [["colher de sopa (12 g)", 12]] },
  { n: "Maionese Heinz tradicional", kcal: 592, p: 0.8, c: 4.2, g: 62.5, m: [["colher de sopa (12 g)", 12]] },
  { n: "Maionese Quero tradicional", kcal: 325, p: 0.8, c: 10, g: 30.8, m: [["colher de sopa (12 g)", 12]] },
  { n: "Ketchup Heinz tradicional", kcal: 100, p: 1, c: 23.3, g: 0, m: [["colher de sopa (15 g)", 15], ["sachê (8 g)", 8]] },
  { n: "Ketchup Hellmann's tradicional", kcal: 107, p: 1.3, c: 24, g: 0, m: [["colher de sopa (15 g)", 15], ["sachê (8 g)", 8]] },
  { n: "Mostarda Heinz amarela", kcal: 73, p: 4, c: 8, g: 3.3, m: [["colher de sopa (12 g)", 12], ["sachê (7 g)", 7]] },
  { n: "Barbecue Heinz", kcal: 160, p: 0.7, c: 38, g: 0, m: [["colher de sopa (15 g)", 15]] },
  { n: "Azeite de oliva extra virgem Gallo", kcal: 900, p: 0, c: 0, g: 100, l: 1, m: [["colher de sopa (13 ml)", 13], ["fio (5 ml)", 5]] },
  { n: "Azeite de oliva extra virgem Andorinha", kcal: 900, p: 0, c: 0, g: 100, l: 1, m: [["colher de sopa (13 ml)", 13], ["fio (5 ml)", 5]] },
  { n: "Óleo de coco extra virgem Copra", kcal: 900, p: 0, c: 0, g: 100, m: [["colher de sopa (13 g)", 13]] },

  // Embutidos e carnes processadas
  { n: "Salsicha hot dog Perdigão", kcal: 257, p: 12, c: 4, g: 21, m: [["unidade (50 g)", 50], ["2 unidades (100 g)", 100]] },
  { n: "Salsicha hot dog Sadia", kcal: 250, p: 12.5, c: 3.8, g: 20, m: [["unidade (50 g)", 50]] },
  { n: "Linguiça toscana Sadia (grelhada)", kcal: 330, p: 16, c: 1, g: 29, m: [["gomo (60 g)", 60], ["2 gomos (120 g)", 120]] },
  { n: "Linguiça calabresa Aurora", kcal: 320, p: 15, c: 2, g: 28, m: [["unidade (80 g)", 80], ["fatias porção (50 g)", 50]] },
  { n: "Linguiça calabresa Perdigão", kcal: 316, p: 15.4, c: 2.2, g: 27.4, m: [["unidade (80 g)", 80], ["fatias porção (50 g)", 50]] },
  { n: "Bacon em cubos Sadia", kcal: 380, p: 15, c: 0.7, g: 35, m: [["porção (30 g)", 30]] },
  { n: "Bacon fatiado Seara (frito)", kcal: 541, p: 34, c: 1.4, g: 43, m: [["fatia (10 g)", 10], ["3 fatias (30 g)", 30]] },
  { n: "Mortadela Ceratti tradicional", kcal: 269, p: 12.4, c: 3.1, g: 22.8, m: [["fatia (15 g)", 15], ["3 fatias (45 g)", 45]] },
  { n: "Mortadela Perdigão Ouro", kcal: 250, p: 12, c: 3.5, g: 20.5, m: [["fatia (15 g)", 15]] },
  { n: "Salame italiano Sadia", kcal: 407, p: 25.3, c: 1.3, g: 33.3, m: [["fatia (10 g)", 10], ["5 fatias (50 g)", 50]] },
  { n: "Apresuntado Perdigão", kcal: 127, p: 13, c: 2.7, g: 7.3, m: [["fatia (15 g)", 15], ["2 fatias (30 g)", 30]] },
  { n: "Blanquet de peru Sadia", kcal: 100, p: 14, c: 2.5, g: 3.5, m: [["fatia (15 g)", 15], ["2 fatias (30 g)", 30]] },

  // Congelados e pratos prontos
  { n: "Nuggets de frango Sadia tradicional", kcal: 250, p: 13, c: 17, g: 14, m: [["unidade (20 g)", 20], ["porção 5 unidades (100 g)", 100]] },
  { n: "Nuggets de frango Perdigão", kcal: 253, p: 12.7, c: 17.3, g: 14.3, m: [["unidade (20 g)", 20], ["porção 5 unidades (100 g)", 100]] },
  { n: "Steak de frango Sadia", kcal: 240, p: 13, c: 16, g: 13.5, m: [["unidade (100 g)", 100]] },
  { n: "Empanado de frango Seara tradicional", kcal: 248, p: 12.5, c: 17.5, g: 14, m: [["unidade (20 g)", 20], ["porção (100 g)", 100]] },
  { n: "Hambúrguer bovino Seara", kcal: 230, p: 13, c: 3, g: 18.5, m: [["unidade (56 g)", 56]] },
  { n: "Hambúrguer bovino Sadia", kcal: 235, p: 12.5, c: 3.5, g: 19, m: [["unidade (56 g)", 56]] },
  { n: "Lasanha à bolonhesa Sadia (pronta)", kcal: 132, p: 6.5, c: 14.5, g: 5.5, m: [["porção (325 g)", 325], ["metade da embalagem (300 g)", 300]] },
  { n: "Lasanha à bolonhesa Perdigão (pronta)", kcal: 130, p: 6.2, c: 14.8, g: 5.3, m: [["porção (325 g)", 325]] },
  { n: "Lasanha quatro queijos Sadia (pronta)", kcal: 145, p: 6.8, c: 15, g: 6.8, m: [["porção (325 g)", 325]] },
  { n: "Escondidinho de carne seca Sadia (pronto)", kcal: 135, p: 6, c: 13, g: 6.5, m: [["porção (300 g)", 300]] },
  { n: "Batata frita congelada McCain (assada)", kcal: 167, p: 2.7, c: 27, g: 5.3, m: [["porção (100 g)", 100]] },
  { n: "Anéis de cebola congelados McCain (assados)", kcal: 233, p: 3.3, c: 33, g: 9.3, m: [["porção (85 g)", 85]] },
  { n: "Pizza congelada Sadia mussarela", kcal: 253, p: 10.7, c: 30, g: 10, m: [["fatia (115 g)", 115], ["pizza inteira (460 g)", 460]] },
  { n: "Torta de frango Sadia (congelada, assada)", kcal: 270, p: 8, c: 26, g: 15, m: [["fatia (100 g)", 100]] },

  // Plant-based (Fazenda Futuro e outros)
  { n: "Futuro Burger (Fazenda Futuro)", kcal: 202, p: 12, c: 8.7, g: 13, m: [["unidade (80 g)", 80], ["2 unidades (160 g)", 160]] },
  { n: "Almôndega vegetal Fazenda Futuro", kcal: 190, p: 11.7, c: 9.2, g: 11.7, m: [["unidade (25 g)", 25], ["porção 4 unidades (100 g)", 100]] },
  { n: "Frango vegetal em tiras Fazenda Futuro", kcal: 155, p: 16, c: 6, g: 7.5, m: [["porção (100 g)", 100]] },
  { n: "Carne moída vegetal Fazenda Futuro", kcal: 195, p: 12, c: 8.5, g: 12.5, m: [["porção (100 g)", 100]] },
  { n: "Hambúrguer vegetal Sadia Veg&Tal", kcal: 210, p: 11, c: 10, g: 13.5, m: [["unidade (80 g)", 80]] },
  { n: "Proteína de soja texturizada (hidratada)", kcal: 105, p: 16, c: 7, g: 0.5, m: [["porção (100 g)", 100]] },

  // ---- Montevérgine: as três com tabela publicada ----
  // A marca é a Indústria de Torrone N. S. de Montevergine, e o torrone é o
  // produto-mãe dela — a Mentinha, que é o que as pessoas procuram pelo nome,
  // é pastilha de chocolate ao leite com menta, outra categoria.
  //
  // Mentinha: o rótulo traz a porção de 25 g (7 pastilhas) com 140 kcal, 13 g
  // de carboidrato e 9 g de gordura. A pastilha de 3,5 g dá 20 kcal, que é o
  // número que o varejo publica — os dois fecham entre si, o que dá confiança
  // na tabela. Por 100 g são 560 kcal: mais da metade do peso é gordura e
  // açúcar, porque é chocolate, não bala de menta.
  { n: "Pastilha Mentinha Montevérgine (chocolate ao leite com menta)", kcal: 560, p: 4.4, c: 52, g: 36, m: [["pastilha (3,5 g)", 3.5], ["porção 7 pastilhas (25 g)", 25], ["caixa (70 g)", 70], ["saco (300 g)", 300]] },
  { n: "Torrone Montevérgine com amendoim", kcal: 415, p: 6, c: 74, g: 10.5, m: [["unidade (17 g)", 17], ["mini (25 g)", 25], ["barra (45 g)", 45], ["barra (90 g)", 90], ["barra (200 g)", 200]] },
  { n: "Torrone Montevérgine com castanha de caju", kcal: 407, p: 3.7, c: 76.7, g: 9, m: [["terço de barra (30 g)", 30], ["barra (90 g)", 90]] },

  // Cereais matinais e granolas
  { n: "Sucrilhos Kellogg's original", kcal: 380, p: 6.7, c: 84, g: 0.7, m: [["porção (30 g)", 30], ["xícara (30 g)", 30]] },
  { n: "Cereal Nescau (Nestlé)", kcal: 380, p: 7, c: 82, g: 2.7, m: [["porção (30 g)", 30], ["xícara (30 g)", 30]] },
  { n: "Corn Flakes Nestlé sem açúcar", kcal: 373, p: 7.7, c: 83, g: 0.7, m: [["porção (30 g)", 30], ["xícara (30 g)", 30]] },
  { n: "Cereal Nesfit original (Nestlé)", kcal: 367, p: 10, c: 76.7, g: 2.3, m: [["porção (30 g)", 30]] },
  { n: "Granola Mãe Terra tradicional", kcal: 430, p: 10, c: 62.5, g: 15, m: [["porção (40 g)", 40], ["colher de sopa (15 g)", 15]] },
  { n: "Granola Jasmine integral tradicional", kcal: 425, p: 9.5, c: 64, g: 14, m: [["porção (40 g)", 40], ["colher de sopa (15 g)", 15]] },

  // Granolas Da Magrinha. A marca publica a tabela por porção de 40 g (meia
  // xícara), com caloria, carboidrato e proteína — não a gordura. Ela está
  // calculada aqui por diferença: o que sobra da caloria declarada depois de
  // descontar proteína e carboidrato a 4 kcal/g. Não é chute, é a própria
  // tabela fechada por aritmética, e por isso o Atwater bate exato.
  { n: "Granola Da Magrinha 7 grãos tradicional", kcal: 348, p: 9.8, c: 60, g: 7.6, m: [["porção (40 g)", 40], ["colher de sopa (15 g)", 15], ["xícara (60 g)", 60]] },
  { n: "Granola Da Magrinha 7 grãos maçã e canela", kcal: 378, p: 10, c: 67.5, g: 7.5, m: [["porção (40 g)", 40], ["colher de sopa (15 g)", 15], ["xícara (60 g)", 60]] },
  { n: "Granola Da Magrinha integral cacau", kcal: 380, p: 9.5, c: 65, g: 9.1, m: [["porção (40 g)", 40], ["colher de sopa (15 g)", 15], ["xícara (60 g)", 60]] },
  { n: "Granola Da Magrinha integral premium (amêndoas e castanha-do-pará)", kcal: 375, p: 10, c: 55, g: 12.8, m: [["porção (40 g)", 40], ["colher de sopa (15 g)", 15], ["xícara (60 g)", 60]] },
  { n: "Aveia em flocos Quaker", kcal: 394, p: 14, c: 66, g: 8, m: [["colher de sopa (15 g)", 15], ["porção (30 g)", 30]] },
  { n: "Farinha de aveia Quaker", kcal: 390, p: 13.5, c: 67, g: 7.5, m: [["colher de sopa (15 g)", 15], ["porção (30 g)", 30]] },
  { n: "Cuscuz de milho flocão Vitamilho (cozido)", kcal: 112, p: 2.2, c: 25, g: 0.4, m: [["fatia (60 g)", 60], ["porção (100 g)", 100]] },
  { n: "Tapioca Da Terrinha (goma hidratada)", kcal: 240, p: 0, c: 60, g: 0, m: [["porção 1 tapioca (50 g)", 50], ["colher de sopa (20 g)", 20]] },

  // Suplementos (mais marcas)
  { n: "Whey protein concentrado Growth", kcal: 403, p: 80, c: 8.3, g: 5.7, m: [["dose (30 g)", 30], ["scoop (30 g)", 30]] },
  { n: "Whey protein isolado Growth", kcal: 370, p: 87, c: 3.3, g: 1.7, m: [["dose (30 g)", 30]] },
  { n: "Whey protein 3W Max Titanium", kcal: 393, p: 70, c: 13.3, g: 5.7, m: [["dose (30 g)", 30], ["scoop (30 g)", 30]] },
  { n: "Top Whey 3W Max Titanium", kcal: 390, p: 66.7, c: 16.7, g: 5, m: [["dose (30 g)", 30]] },
  { n: "Whey protein concentrado Dux Nutrition", kcal: 397, p: 75, c: 10, g: 5.7, m: [["dose (30 g)", 30]] },
  { n: "Whey protein isolado Dux Nutrition", kcal: 373, p: 83.3, c: 5, g: 2.3, m: [["dose (30 g)", 30]] },
  { n: "Whey 100% Pure Integralmédica", kcal: 400, p: 78, c: 9, g: 5.5, m: [["dose (30 g)", 30]] },
  { n: "Whey protein Probiótica 100%", kcal: 397, p: 76.7, c: 10, g: 5.3, m: [["dose (30 g)", 30]] },
  // Bold Whey 3W (concentrado + isolado + hidrolisado), da Bold Snacks. O
  // rótulo declara por dose de 30 g: 117 kcal, 22 g de proteína, 2,7 g de
  // carboidrato e 2 g de gordura — cookies & cream e milkshake de baunilha
  // trazem a mesma tabela. Por 100 g: ~390 kcal, 73,3 p, 9 c, 6,7 g, e a conta
  // fecha (73,3·4 + 9·4 + 6,7·9 = 389,5).
  { n: "Whey protein Bold 3W cookies & cream", kcal: 390, p: 73.3, c: 9, g: 6.7, m: [["dose (30 g)", 30], ["pote (900 g)", 900]] },
  { n: "Whey protein Bold 3W milkshake de baunilha", kcal: 390, p: 73.3, c: 9, g: 6.7, m: [["dose (30 g)", 30], ["pote (900 g)", 900]] },
  { n: "Creatina Max Titanium", kcal: 0, p: 0, c: 0, g: 0, m: [["dose (3 g)", 3], ["dose (5 g)", 5]] },
  { n: "Creatina Growth", kcal: 0, p: 0, c: 0, g: 0, m: [["dose (3 g)", 3], ["dose (5 g)", 5]] },
  { n: "Albumina Naturovos", kcal: 373, p: 80, c: 6.7, g: 0, m: [["dose (30 g)", 30], ["colher de sopa (15 g)", 15]] },
  { n: "Hipercalórico Growth Mass", kcal: 400, p: 15, c: 75, g: 3.5, m: [["dose (100 g)", 100]] },
  { n: "Pasta de amendoim Power One integral", kcal: 580, p: 26, c: 17, g: 46, m: [["colher de sopa (15 g)", 15]] },
  // Bold: a marca não tem uma barra, tem três linhas, e elas se distinguem pela
  // proteína na embalagem — BOLD 21 g e BOLD Crunch 18 g, as duas na barra de
  // 60 g, e BOLD Tube 10 g, que é o tubo de wafer de 40 g. (Existem ainda a
  // BOLD 14 g e a BOLD Thin de 12 g, que não entraram aqui.)
  //
  // Os valores de 205 kcal que estavam aqui eram da fórmula antiga, de 20 g de
  // proteína. A atual declara ~230 kcal na barra, e é ela que fecha: 21 · 4 +
  // (18 − 5) · 4 + 5 · 2 + 9,5 · 9 = 231,5 contra as 232 do rótulo, contando a
  // fibra a 2 kcal/g. Com a fibra a 4 kcal/g — que é como a conferência rápida
  // do projeto soma — dá ~4% a mais, e esse excesso é esperado, não erro.
  { n: "Barra de proteína BOLD bombom crocante (21 g de proteína, 60 g)", kcal: 386.7, p: 35, c: 30, g: 15.8, m: [["unidade (60 g)", 60]] },
  { n: "Barra de proteína BOLD doce de leite (21 g de proteína, 60 g)", kcal: 381.7, p: 35, c: 33.3, g: 13.8, m: [["unidade (60 g)", 60]] },
  { n: "Barra de proteína BOLD café e doce de leite (21 g de proteína, 60 g)", kcal: 385, p: 33.3, c: 31.7, g: 13.3, m: [["unidade (60 g)", 60]] },
  { n: "Barra de proteína BOLD Crunch brigadeiro (18 g de proteína, 60 g)", kcal: 358.3, p: 30, c: 28.3, g: 16.3, m: [["unidade (60 g)", 60]] },
  { n: "Barra de proteína BOLD Crunch cookies & cream (18 g de proteína, 60 g)", kcal: 350, p: 30, c: 28.3, g: 15.8, m: [["unidade (60 g)", 60]] },
  { n: "BOLD Tube avelã (tubo de wafer recheado, 10 g de proteína, 40 g)", kcal: 447.5, p: 25, c: 27.5, g: 30, m: [["unidade (40 g)", 40]] },
  { n: "Barra de proteína Integralmédica Best Whey", kcal: 380, p: 33.3, c: 40, g: 10, m: [["unidade (33 g)", 33]] },

  // Protein Crisp Bar, da Integralmédica: a barra de 45 g com crisps de soja.
  // Rótulo: 196 kcal, 12 g de proteína e 22 g de carboidrato na unidade — a
  // gordura sai por diferença e fecha a conta em cima. Os sabores repetem esse
  // perfil, com o de leite em pó e creme de avelã declarando 13 g de proteína.
  { n: "Barra de proteína Integralmédica Protein Crisp Ovomaltine", kcal: 436, p: 26.7, c: 48.9, g: 14.9, m: [["unidade (45 g)", 45]] },
  { n: "Barra de proteína Integralmédica Protein Crisp Romeu e Julieta", kcal: 436, p: 26.7, c: 48.9, g: 14.9, m: [["unidade (45 g)", 45]] },
  { n: "Barra de proteína Integralmédica Protein Crisp trufa de avelã", kcal: 436, p: 26.7, c: 48.9, g: 14.9, m: [["unidade (45 g)", 45]] },
  { n: "Barra de proteína Integralmédica Protein Crisp torta de limão", kcal: 436, p: 26.7, c: 48.9, g: 14.9, m: [["unidade (45 g)", 45]] },
  { n: "Barra de proteína Integralmédica Protein Crisp doce de coco", kcal: 436, p: 26.7, c: 48.9, g: 14.9, m: [["unidade (45 g)", 45]] },
  { n: "Barra de proteína Integralmédica Protein Crisp Duo Crunch", kcal: 436, p: 26.7, c: 48.9, g: 14.9, m: [["unidade (45 g)", 45]] },
  { n: "Barra de proteína Integralmédica Protein Crisp leite Ninho com creme de avelã", kcal: 440, p: 28.9, c: 47, g: 15.1, m: [["unidade (45 g)", 45]] },

  // Power Protein Bar, da Max Titanium: barra grande, de 90 g. Rótulo: 359 kcal
  // com 29 g de proteína e 29 de carboidrato.
  { n: "Barra de proteína Max Titanium Power Protein Bar milk caramel", kcal: 399, p: 32.2, c: 32.2, g: 15.7, m: [["unidade (90 g)", 90], ["meia barra (45 g)", 45]] },
  { n: "Barra de proteína Max Titanium Power Protein Bar chocolate", kcal: 399, p: 32.2, c: 32.2, g: 15.7, m: [["unidade (90 g)", 90], ["meia barra (45 g)", 45]] },

  // Barras da Pinati (amendoim). Âncoras de rótulo: a Double Bar tem 35 g e
  // 149 kcal, e a Double Whey tem 50 g com 15 g de proteína, as duas sem açúcar
  // adicionado. A Double Bar é vendida como barra de cereal no supermercado,
  // embora seja de amendoim com cobertura de chocolate meio amargo.
  { n: "Barra Pinati Double Bar doce de leite", kcal: 426, p: 14.3, c: 34.3, g: 25.7, m: [["unidade (35 g)", 35]] },
  { n: "Barra Pinati Double Bar coco, amendoim e chocolate", kcal: 426, p: 14.3, c: 34.3, g: 25.7, m: [["unidade (35 g)", 35]] },
  { n: "Barra de proteína Pinati Double Whey avelã e leite", kcal: 400, p: 30, c: 30, g: 18, m: [["unidade (50 g)", 50]] },
  { n: "Barra de proteína Pinati Double Whey cookies and cream", kcal: 400, p: 30, c: 30, g: 18, m: [["unidade (50 g)", 50]] },
  { n: "Barra de proteína Pinati Double Whey coco frappé", kcal: 400, p: 30, c: 30, g: 18, m: [["unidade (50 g)", 50]] },
  { n: "Pinati Nuts original (amendoim)", kcal: 560, p: 24, c: 20, g: 42, m: [["pacote (30 g)", 30]] },
  { n: "Pinati Protein Cups pasta de amendoim", kcal: 500, p: 24, c: 30, g: 31, m: [["unidade (21 g)", 21]] },

  // Barras de cereal de mercado. Cada uma ancorada na caloria por unidade que a
  // marca publica — Trio brigadeiro 72 kcal em 20 g, Ritter brigadeiro 80 e
  // brownie 90 nos mesmos 20 g, Nutry Nuts 150 em 30 g. Os macros seguem a
  // composição da categoria (aveia, xarope e arroz puffado) ajustada para fechar
  // nessa caloria.
  { n: "Barra de cereal Trio brigadeiro", kcal: 360, p: 4.5, c: 68, g: 7, m: [["unidade (20 g)", 20]] },
  { n: "Barra de cereal Trio tradicional", kcal: 380, p: 5, c: 71, g: 7.5, m: [["unidade (20 g)", 20]] },
  { n: "Barra de cereal Ritter brigadeiro", kcal: 400, p: 5, c: 68, g: 11, m: [["unidade (20 g)", 20]] },
  { n: "Barra de cereal Ritter brownie com cobertura branca", kcal: 450, p: 5, c: 62, g: 20, m: [["unidade (20 g)", 20]] },
  { n: "Barra de cereal Ritter banana", kcal: 390, p: 4.5, c: 72, g: 8, m: [["unidade (20 g)", 20]] },
  { n: "Barra de cereal Nutry tradicional", kcal: 409, p: 5, c: 70, g: 12, m: [["unidade (22 g)", 22]] },
  { n: "Barra de cereal Nutry Nuts original", kcal: 500, p: 12, c: 40, g: 32, m: [["unidade (30 g)", 30]] },

  // Barras da Nutrata. Dois rótulos conferidos servem de âncora: a Charge Bar
  // (parceria com a Nestlé) tem 45 g, 196 kcal e 11 g de proteína; a Whey Grego
  // Bar tem 40 g, 154 kcal e os mesmos 11 g. Dentro de cada linha os sabores
  // mudam pouco, então eles herdam a composição da âncora — a gordura é o que
  // separa as duas, porque a Charge leva amendoim e cobertura de chocolate.
  { n: "Barra de proteína Nutrata Charge Bar (caramelo, amendoim e chocolate)", kcal: 436, p: 24.4, c: 40, g: 20, m: [["unidade (45 g)", 45]] },
  { n: "Barra de proteína Nutrata Charge Dark Bar (chocolate meio amargo)", kcal: 433, p: 24.4, c: 35.6, g: 22.2, m: [["unidade (45 g)", 45]] },
  { n: "Barra de proteína Nutrata Whey Grego doce de leite Havanna", kcal: 385, p: 27.5, c: 46.3, g: 10, m: [["unidade (40 g)", 40]] },
  { n: "Barra de proteína Nutrata Whey Grego beijinho", kcal: 385, p: 27.5, c: 46.3, g: 10, m: [["unidade (40 g)", 40]] },
  { n: "Barra de proteína Nutrata Whey Grego brigadeiro", kcal: 385, p: 27.5, c: 46.3, g: 10, m: [["unidade (40 g)", 40]] },
  { n: "Barra de proteína Nutrata Whey Grego maracujá", kcal: 385, p: 27.5, c: 46.3, g: 10, m: [["unidade (40 g)", 40]] },

  // Sorvetes de pote e açaí
  { n: "Sorvete Kibon pote napolitano", kcal: 180, p: 2.8, c: 25, g: 7.5, m: [["bola (60 g)", 60], ["porção (75 g)", 75]] },
  { n: "Sorvete Kibon pote creme", kcal: 190, p: 3, c: 24, g: 8.8, m: [["bola (60 g)", 60], ["porção (75 g)", 75]] },
  { n: "Sorvete Nestlé pote chocolate", kcal: 195, p: 3.2, c: 25, g: 9, m: [["bola (60 g)", 60]] },
  { n: "Açaí Frooty tradicional (polpa adoçada)", kcal: 110, p: 1, c: 21, g: 3, m: [["copo (200 g)", 200], ["tigela (300 g)", 300]] },
  { n: "Açaí Frooty zero (sem açúcar)", kcal: 58, p: 0.8, c: 6.3, g: 3.3, m: [["copo (200 g)", 200], ["tigela (300 g)", 300]] },
  { n: "Picolé Kibon Fruttare limão", kcal: 78, p: 0, c: 19, g: 0, m: [["unidade (55 g)", 55]] },
  { n: "Sorvete Diletto pistache", kcal: 230, p: 4.5, c: 26, g: 12, m: [["bola (60 g)", 60]] },

  // Enlatados e conservas (mais itens)
  { n: "Atum ralado em óleo Gomes da Costa (drenado)", kcal: 190, p: 26, c: 0, g: 9.5, m: [["lata drenada (120 g)", 120], ["colher de sopa (20 g)", 20]] },
  { n: "Atum sólido em água Coqueiro (drenado)", kcal: 116, p: 26, c: 0, g: 1, m: [["lata drenada (120 g)", 120]] },
  { n: "Sardinha em óleo Coqueiro (drenada)", kcal: 233, p: 24, c: 0, g: 15, m: [["lata drenada (84 g)", 84], ["unidade (30 g)", 30]] },
  { n: "Sardinha em molho de tomate Gomes da Costa", kcal: 163, p: 17, c: 2.5, g: 9.5, m: [["lata (125 g)", 125]] },
  { n: "Milho verde em conserva Predilecta (drenado)", kcal: 98, p: 3, c: 19, g: 1.2, m: [["lata drenada (170 g)", 170], ["colher de sopa (25 g)", 25]] },
  { n: "Ervilha em conserva Bonduelle (drenada)", kcal: 72, p: 4.6, c: 12, g: 0.4, m: [["lata drenada (170 g)", 170], ["colher de sopa (25 g)", 25]] },
  { n: "Grão de bico em conserva Bonduelle (drenado)", kcal: 120, p: 6.5, c: 18, g: 2.5, m: [["lata drenada (240 g)", 240], ["colher de sopa (25 g)", 25]] },
  { n: "Palmito pupunha em conserva Vale do Ivaí", kcal: 25, p: 2, c: 4, g: 0, m: [["unidade tolete (35 g)", 35], ["vidro drenado (300 g)", 300]] },
  { n: "Azeitona verde Vale Fértil (drenada)", kcal: 137, p: 1, c: 4.5, g: 13, m: [["unidade (4 g)", 4], ["porção 10 unidades (40 g)", 40]] },
  { n: "Molho de tomate Pomarola tradicional", kcal: 35, p: 1.3, c: 6.5, g: 0.3, m: [["colher de sopa (30 g)", 30], ["meia embalagem (170 g)", 170]] },
  { n: "Extrato de tomate Elefante", kcal: 60, p: 2.5, c: 12, g: 0, m: [["colher de sopa (30 g)", 30]] },
  { n: "Massa de tomate Quero pesada", kcal: 55, p: 2.3, c: 11, g: 0, m: [["colher de sopa (30 g)", 30]] },

  // Massas e instantâneos
  { n: "Macarrão instantâneo Nissin Miojo carne (preparado)", kcal: 176, p: 3.6, c: 24, g: 7.2, m: [["pacote preparado (250 g)", 250]] },
  { n: "Macarrão instantâneo Nissin Miojo galinha caipira (preparado)", kcal: 174, p: 3.6, c: 24, g: 7, m: [["pacote preparado (250 g)", 250]] },
  { n: "Cup Noodles Nissin carne", kcal: 440, p: 8.7, c: 56.5, g: 20, m: [["copo (69 g)", 69]] },
  { n: "Macarrão Adria espaguete (cozido)", kcal: 157, p: 5.3, c: 32, g: 0.7, m: [["pegador (110 g)", 110], ["prato (220 g)", 220]] },
  { n: "Macarrão Barilla espaguete (cozido)", kcal: 158, p: 5.5, c: 31.5, g: 0.8, m: [["pegador (110 g)", 110], ["prato (220 g)", 220]] },
  { n: "Macarrão Renata parafuso (cozido)", kcal: 156, p: 5.2, c: 31.8, g: 0.7, m: [["pegador (110 g)", 110]] },
  { n: "Nhoque de batata Frescarini (cozido)", kcal: 165, p: 4, c: 35, g: 0.8, m: [["porção (200 g)", 200]] },
  { n: "Massa de pastel Massa Leve (disco frito)", kcal: 420, p: 7, c: 48, g: 22, m: [["disco médio (30 g)", 30]] },

  // Salgadinhos e snacks (mais marcas)
  { n: "Doritos queijo nacho", kcal: 500, p: 7, c: 60, g: 25, m: [["porção (25 g)", 25], ["pacote (140 g)", 140]] },
  { n: "Ruffles original", kcal: 536, p: 6.4, c: 52, g: 33, m: [["porção (25 g)", 25], ["pacote (140 g)", 140]] },
  { n: "Torcida Junior queijo", kcal: 480, p: 6, c: 62, g: 22, m: [["porção (25 g)", 25], ["pacote (70 g)", 70]] },
  { n: "Fandangos presunto", kcal: 500, p: 6, c: 62, g: 24, m: [["porção (25 g)", 25], ["pacote (140 g)", 140]] },
  { n: "Cheetos lua parmesão", kcal: 480, p: 7, c: 64, g: 20, m: [["porção (25 g)", 25], ["pacote (125 g)", 125]] },
  { n: "Batata Pringles original", kcal: 536, p: 4, c: 53.6, g: 33, m: [["porção (25 g)", 25], ["tubo (114 g)", 114]] },
  { n: "Biscoito de arroz Camil integral", kcal: 387, p: 8, c: 82, g: 2.7, m: [["unidade (9 g)", 9], ["3 unidades (27 g)", 27]] },
  { n: "Mix de castanhas Agtal", kcal: 600, p: 15, c: 20, g: 50, m: [["porção (30 g)", 30], ["punhado (30 g)", 30]] },
  { n: "Castanha de caju Agtal torrada e salgada", kcal: 570, p: 17, c: 30, g: 43, m: [["porção (30 g)", 30], ["punhado (30 g)", 30]] },
  { n: "Castanha-do-pará Agtal", kcal: 656, p: 14.3, c: 12.3, g: 63.5, m: [["unidade (4 g)", 4], ["porção (30 g)", 30]] },

  // Cafés e cápsulas
  { n: "Café solúvel Nescafé Original (pó)", kcal: 350, p: 15, c: 65, g: 0.5, m: [["colher de chá (2 g)", 2]] },
  { n: "Cappuccino Três Corações clássico (pó)", kcal: 430, p: 10, c: 70, g: 12, m: [["colher de sopa (10 g)", 10], ["porção (20 g)", 20]] },
  { n: "Café com leite 3 Corações (pó preparado)", kcal: 60, p: 1.5, c: 10, g: 1.5, l: 1, m: [["xícara (150 ml)", 150]] },
  // ---- Expansão 4: pães Visconti/Nutrella, Polenguinho, congelados Bem Brasil,
  //      sopas, pipocas, doces Kinder/Ferrero, sobremesas, destilados etc. ----

  // Pães e bolinhos (marcas que faltavam)
  { n: "Pão de forma Visconti tradicional", kcal: 253, p: 8, c: 47.5, g: 3, m: [["fatia (25 g)", 25], ["2 fatias (50 g)", 50]] },
  { n: "Pão de forma integral Visconti", kcal: 240, p: 9.5, c: 44, g: 3, m: [["fatia (25 g)", 25], ["2 fatias (50 g)", 50]] },
  { n: "Bisnaguinha Visconti", kcal: 300, p: 8, c: 55, g: 5, m: [["unidade (20 g)", 20]] },
  { n: "Bolinho Visconti duplo chocolate", kcal: 390, p: 5, c: 52, g: 17.5, m: [["unidade (40 g)", 40]] },
  { n: "Pão de forma Nutrella original", kcal: 250, p: 9, c: 45, g: 3.3, m: [["fatia (25 g)", 25], ["2 fatias (50 g)", 50]] },
  { n: "Pão de forma Nutrella 12 grãos", kcal: 245, p: 11, c: 40, g: 4.5, m: [["fatia (25 g)", 25], ["2 fatias (50 g)", 50]] },
  { n: "Rap10 tradicional (tortilha wrap)", kcal: 305, p: 8.5, c: 53, g: 6.5, m: [["unidade (35 g)", 35]] },
  { n: "Rap10 integral (tortilha wrap)", kcal: 290, p: 9.5, c: 49, g: 6, m: [["unidade (35 g)", 35]] },

  // Queijos e sobremesas lácteas
  { n: "Polenguinho original (Polenghi)", kcal: 265, p: 17.6, c: 2.9, g: 20.5, m: [["unidade (17 g)", 17]] },
  { n: "Polenguinho light (Polenghi)", kcal: 211, p: 21, c: 3, g: 13, m: [["unidade (17 g)", 17]] },
  { n: "Queijo parmesão ralado Vigor", kcal: 453, p: 35, c: 4, g: 33, m: [["colher de sopa (10 g)", 10], ["sachê (50 g)", 50]] },
  { n: "Sobremesa Danette chocolate (Danone)", kcal: 122, p: 2.7, c: 20, g: 3.3, m: [["pote (90 g)", 90]] },
  { n: "Sobremesa Chandelle chocolate (Nestlé)", kcal: 130, p: 3, c: 21, g: 3.7, m: [["pote (90 g)", 90]] },

  // Congelados Bem Brasil
  { n: "Batata palito congelada Bem Brasil (assada)", kcal: 150, p: 2.4, c: 24, g: 4.7, m: [["porção (100 g)", 100]] },
  { n: "Batata rústica congelada Bem Brasil (assada)", kcal: 140, p: 2.5, c: 23, g: 4, m: [["porção (100 g)", 100]] },
  { n: "Mandioca palito congelada Bem Brasil (assada)", kcal: 165, p: 1.3, c: 30, g: 4, m: [["porção (100 g)", 100]] },
  { n: "Polenta palito congelada Bem Brasil (frita)", kcal: 150, p: 2, c: 25, g: 4.5, m: [["porção (100 g)", 100]] },

  // Pastas e geleias
  // Chocolícia (Mondelez, recheio feito com chocolate Lacta). A tabela da
  // embalagem — porção de 30 g, cerca de 3 biscoitos: 145 kcal, P 1,6,
  // C 21, G 6,1 — fecha em Atwater exatamente (145,3 contra 145), que é
  // assinatura de rótulo. Convertida para 100 g abaixo. Vendida em 132 g e
  // em 143 g.
  { n: "Biscoito recheado Chocolícia chocolate (Lacta)", kcal: 483.3, p: 5.3, c: 70, g: 20.3, m: [["unidade (10 g)", 10], ["porção 3 unidades (30 g)", 30], ["pacote (132 g)", 132], ["pacote (143 g)", 143]] },

  // ---- Bel: o Moranguete tradicional ----
  // Quatro lojas publicam a tabela em porções diferentes (26 g, 13 g, 9 g).
  // Normalizadas para 100 g elas convergem — 431, 415, 422 e 392 kcal —, e a
  // média fecha em Atwater exatamente. A divergência aparente entre as fontes
  // era só tamanho de porção.
  { n: "Bombom Moranguete (Bel)", kcal: 415, p: 1, c: 78, g: 11, m: [["unidade (13 g)", 13], ["mini (9 g)", 9], ["caixa 36 unidades (468 g)", 468]] },

  // ---- Mukebar (+Mu, Santa Helena): barra de 60 g com 15 g de proteína ----
  // Destes dois a tabela está publicada por dois lojistas cada, e as duas
  // fecham em Atwater com menos de 1% de folga. Os outros seis sabores da
  // linha estão em curados.mjs como estimativa.
  { n: "Barra de proteína Mukebar Paçoquita (paçoca, +Mu Santa Helena)", kcal: 396.7, p: 25, c: 30, g: 20, m: [["unidade (60 g)", 60]] },
  { n: "Barra de proteína Mukebar chocolate Duo (+Mu Santa Helena)", kcal: 375, p: 25, c: 28.3, g: 18.3, m: [["unidade (60 g)", 60]] },
  { n: "Amendocrem tradicional (creme de amendoim)", kcal: 533, p: 13, c: 40, g: 36, m: [["colher de sopa (15 g)", 15]] },
  { n: "Geleia Queensberry morango", kcal: 240, p: 0.4, c: 58, g: 0, m: [["colher de sopa (20 g)", 20]] },
  { n: "Geleia Queensberry diet morango", kcal: 120, p: 0.5, c: 29, g: 0, m: [["colher de sopa (20 g)", 20]] },
  { n: "Achocolatado Ovomaltine flocos crocantes", kcal: 430, p: 7, c: 75, g: 10, m: [["colher de sopa (10 g)", 10], ["porção (20 g)", 20]] },

  // Sopas e caldos
  { n: "Sopa instantânea Vono creme de galinha", kcal: 365, p: 8, c: 60, g: 10, m: [["sachê (17 g)", 17]] },
  { n: "Sopa instantânea Vono creme de queijo", kcal: 375, p: 7.5, c: 58, g: 12, m: [["sachê (17 g)", 17]] },
  { n: "Caldo Knorr galinha (cubo)", kcal: 250, p: 8, c: 15, g: 17, m: [["cubo (9,5 g)", 9.5]] },
  { n: "Caldo Knorr carne (cubo)", kcal: 245, p: 8, c: 14, g: 17, m: [["cubo (9,5 g)", 9.5]] },
  { n: "Feijoada enlatada Bordon", kcal: 155, p: 9, c: 11, g: 8, m: [["porção (250 g)", 250], ["lata (830 g)", 830]] },
  { n: "Seleta de legumes Quero (drenada)", kcal: 60, p: 2.5, c: 10, g: 0.8, m: [["lata drenada (170 g)", 170], ["colher de sopa (25 g)", 25]] },

  // Pipocas
  { n: "Pipoca de micro-ondas Yoki manteiga (estourada)", kcal: 440, p: 8, c: 57, g: 19, m: [["porção (25 g de milho)", 25], ["pacote estourado (100 g)", 100]] },
  { n: "Pipoca de micro-ondas Yoki natural com sal (estourada)", kcal: 400, p: 10, c: 62, g: 12, m: [["porção (25 g de milho)", 25], ["pacote estourado (100 g)", 100]] },
  { n: "Pipoca pronta Yoki cinema (balde)", kcal: 480, p: 7, c: 55, g: 26, m: [["porção (25 g)", 25]] },

  // Chocolates e doces que faltavam
  { n: "Kinder Ovo (chocolate)", kcal: 566, p: 8.8, c: 53.5, g: 35, m: [["unidade (20 g)", 20]] },
  { n: "Ferrero Rocher", kcal: 577, p: 7.3, c: 44.2, g: 42.7, m: [["unidade (12,5 g)", 12.5], ["3 unidades (37,5 g)", 37.5]] },
  { n: "Paçoquita (Santa Helena)", kcal: 487, p: 12.5, c: 52.5, g: 25, m: [["unidade (21 g)", 21]] },
  { n: "Bala de gelatina Fini Tubes morango", kcal: 335, p: 5, c: 78, g: 0, m: [["porção (30 g)", 30], ["unidade (7 g)", 7]] },
  { n: "Bala de gelatina Fini Beijos morango", kcal: 340, p: 5, c: 79, g: 0, m: [["porção (30 g)", 30]] },
  { n: "Bala Halls extra forte", kcal: 395, p: 0, c: 98, g: 0, m: [["unidade (2,5 g)", 2.5]] },
  { n: "Chiclete Trident menta", kcal: 165, p: 0, c: 65, g: 0, m: [["unidade (1,9 g)", 1.9]] },

  // Refrigerantes regionais e bebidas
  { n: "Refrigerante Sukita laranja", kcal: 47, p: 0, c: 11.8, g: 0, l: 1, m: [["lata (350 ml)", 350], ["copo (250 ml)", 250]] },
  { n: "Refrigerante Itubaína", kcal: 44, p: 0, c: 11, g: 0, l: 1, m: [["lata (350 ml)", 350], ["garrafa (600 ml)", 600]] },
  { n: "Refrigerante Guaraná Jesus", kcal: 48, p: 0, c: 12, g: 0, l: 1, m: [["lata (350 ml)", 350]] },
  { n: "Refrigerante Kuat guaraná", kcal: 40, p: 0, c: 10, g: 0, l: 1, m: [["lata (350 ml)", 350]] },
  { n: "Suco Prats laranja integral", kcal: 45, p: 0.7, c: 10, g: 0, l: 1, m: [["copo (200 ml)", 200], ["garrafa (900 ml)", 900]] },

  // Destilados (dose)
  { n: "Cachaça 51", kcal: 220, p: 0, c: 0, g: 0, l: 1, m: [["dose (50 ml)", 50]] },
  { n: "Vodka Smirnoff", kcal: 220, p: 0, c: 0, g: 0, l: 1, m: [["dose (50 ml)", 50]] },
  { n: "Whisky Johnnie Walker Red Label", kcal: 220, p: 0, c: 0, g: 0, l: 1, m: [["dose (50 ml)", 50]] },
  { n: "Gin Tanqueray", kcal: 263, p: 0, c: 0, g: 0, l: 1, m: [["dose (50 ml)", 50]] },

  // Óleos e temperos
  { n: "Óleo de soja Liza", kcal: 900, p: 0, c: 0, g: 100, l: 1, m: [["colher de sopa (13 ml)", 13], ["fio (5 ml)", 5]] },
  { n: "Molho de pimenta Tabasco", kcal: 12, p: 1, c: 2, g: 0, m: [["colher de chá (5 g)", 5]] },
  { n: "Mostarda Hemmer escura", kcal: 90, p: 5, c: 10, g: 3, m: [["colher de sopa (12 g)", 12]] },
  // ---- Expansão 5: linha completa de wheys (isolados e concentrados) ----
  { n: "Whey isolado Iso Triple Zero Integralmédica", kcal: 353, p: 83, c: 3, g: 0.7, m: [["dose (30 g)", 30], ["scoop (30 g)", 30]] },
  { n: "Nutri Whey Protein Integralmédica (concentrado)", kcal: 382, p: 73.5, c: 11.8, g: 4.4, m: [["dose (34 g)", 34], ["scoop (34 g)", 34]] },
  { n: "Whey isolado Isofort Vitafor", kcal: 367, p: 83, c: 1.5, g: 0.5, m: [["dose (30 g)", 30], ["sachê (30 g)", 30]] },
  { n: "Whey isolado ISO 100 Dymatize (hidrolisado)", kcal: 375, p: 78, c: 6, g: 1.6, m: [["dose (32 g)", 32], ["scoop (32 g)", 32]] },
  { n: "Whey Gold Standard 100% Optimum Nutrition", kcal: 395, p: 79, c: 10, g: 3.3, m: [["dose (30 g)", 30], ["scoop (30 g)", 30]] },
  { n: "Whey 100% Max Titanium (concentrado)", kcal: 403, p: 70, c: 19, g: 6, m: [["dose (30 g)", 30], ["scoop (30 g)", 30]] },
  { n: "Whey isolado Iso Whey Max Titanium", kcal: 370, p: 87, c: 3.3, g: 1, m: [["dose (30 g)", 30]] },
  { n: "Best Whey Atlhetica Nutrition (concentrado)", kcal: 391, p: 69, c: 17, g: 5.7, m: [["dose (35 g)", 35], ["scoop (35 g)", 35]] },
  { n: "Whey 100% Black Skull", kcal: 390, p: 67, c: 20, g: 5, m: [["dose (30 g)", 30]] },
  { n: "Whey isolado Nitro Tech Iso Muscletech", kcal: 370, p: 81, c: 6, g: 1.5, m: [["dose (32 g)", 32]] },
  { n: "Whey zero lactose Verde Campo Natural Whey", kcal: 380, p: 80, c: 8, g: 3, m: [["dose (30 g)", 30]] },
  { n: "Creatina Integralmédica", kcal: 0, p: 0, c: 0, g: 0, m: [["dose (3 g)", 3], ["dose (5 g)", 5]] },
  { n: "Creatina Soldiers Nutrition", kcal: 0, p: 0, c: 0, g: 0, m: [["dose (3 g)", 3], ["dose (5 g)", 5]] },
  // ---- Expansão 6: linhas de biscoitos secos (maisena, leite, Maria, rosquinhas) ----
  { n: "Biscoito maisena Tostines", kcal: 440, p: 8, c: 76, g: 11.5, m: [["unidade (6 g)", 6], ["porção 5 un (30 g)", 30]] },
  { n: "Biscoito leite Tostines", kcal: 445, p: 8, c: 75, g: 12.5, m: [["unidade (6 g)", 6], ["porção 5 un (30 g)", 30]] },
  { n: "Biscoito Cream Cracker Tostines", kcal: 435, p: 9.5, c: 70, g: 12.5, m: [["unidade (7 g)", 7], ["porção (30 g)", 30]] },
  { n: "Biscoito maisena Vitarella", kcal: 440, p: 8, c: 76, g: 11, m: [["unidade (6 g)", 6], ["porção (30 g)", 30]] },
  { n: "Biscoito leite Vitarella", kcal: 448, p: 8, c: 75, g: 13, m: [["unidade (6 g)", 6], ["porção (30 g)", 30]] },
  { n: "Biscoito Maria Vitarella", kcal: 435, p: 7.5, c: 77, g: 10.5, m: [["unidade (6 g)", 6], ["porção (30 g)", 30]] },
  { n: "Biscoito Maria Marilan", kcal: 437, p: 7.7, c: 76.7, g: 10.7, m: [["unidade (6 g)", 6], ["porção (30 g)", 30]] },
  { n: "Biscoito leite Piraquê", kcal: 447, p: 8.3, c: 74, g: 13.3, m: [["unidade (6 g)", 6], ["porção (30 g)", 30]] },
  { n: "Biscoito maisena Adria", kcal: 442, p: 8, c: 76, g: 11.7, m: [["unidade (6 g)", 6], ["porção (30 g)", 30]] },
  { n: "Biscoito rosquinha de coco Marilan", kcal: 460, p: 6.7, c: 73.3, g: 15, m: [["unidade (5 g)", 5], ["porção (30 g)", 30]] },
  { n: "Biscoito rosquinha de chocolate Vitarella", kcal: 455, p: 7, c: 73, g: 15, m: [["unidade (5 g)", 5], ["porção (30 g)", 30]] },
  { n: "Biscoito amanteigado Bauducco", kcal: 480, p: 6.7, c: 70, g: 20, m: [["unidade (10 g)", 10], ["porção (30 g)", 30]] },
  { n: "Biscoito integral Nesfit (Nestlé)", kcal: 430, p: 8.3, c: 71.7, g: 13.3, m: [["unidade (7 g)", 7], ["porção (30 g)", 30]] },
  { n: "Biscoito Tostines wafer chocolate", kcal: 510, p: 5, c: 66, g: 25, m: [["unidade (10 g)", 10], ["porção (30 g)", 30]] },
  { n: "Biscoito recheado Passatempo morango (Nestlé)", kcal: 478, p: 5, c: 71, g: 19.3, m: [["unidade (13 g)", 13], ["porção (30 g)", 30]] },
  { n: "Biscoito salgadinho Club Social integral", kcal: 450, p: 8.3, c: 66.7, g: 16.7, m: [["pacote individual (24 g)", 24]] },
  // ---- Balas, caramelos e gomas de marca ----
  { n: "Bala Butter Toffees leite (Arcor)", kcal: 400, p: 1.5, c: 82, g: 7.5, m: [["unidade (6 g)", 6], ["porção 3 un (18 g)", 18]] },
  { n: "Bala Butter Toffees chocolate (Arcor)", kcal: 405, p: 1.7, c: 81, g: 8, m: [["unidade (6 g)", 6], ["porção 3 un (18 g)", 18]] },
  { n: "Bala Butter Toffees maracujá (Arcor)", kcal: 395, p: 1.3, c: 83, g: 7, m: [["unidade (6 g)", 6], ["porção 3 un (18 g)", 18]] },
  { n: "Bala Butter Toffees café (Arcor)", kcal: 400, p: 1.5, c: 82, g: 7.5, m: [["unidade (6 g)", 6]] },
  { n: "Bala Butter Toffees coco (Arcor)", kcal: 405, p: 1.5, c: 81, g: 8, m: [["unidade (6 g)", 6]] },
  { n: "Bala Butter Toffees doce de leite (Arcor)", kcal: 400, p: 1.6, c: 82, g: 7.5, m: [["unidade (6 g)", 6]] },
  { n: "Bala Butter Toffees zero açúcar (Arcor)", kcal: 300, p: 1, c: 88, g: 5, m: [["unidade (5 g)", 5]] },
  { n: "Bala de caramelo Toffee (genérica)", kcal: 400, p: 1.5, c: 82, g: 7.5, m: [["unidade (6 g)", 6]] },
  { n: "Bala Juquinha (Peccin)", kcal: 385, p: 0, c: 96, g: 0, m: [["unidade (5 g)", 5]] },
  { n: "Bala 7Belo (Peccin)", kcal: 350, p: 0.5, c: 87, g: 0, m: [["unidade (5 g)", 5]] },
  { n: "Bala de goma Fini tubes (sortida)", kcal: 335, p: 5, c: 78, g: 0, m: [["unidade (7 g)", 7], ["porção (30 g)", 30]] },
  { n: "Bala Freegells (Riclan)", kcal: 390, p: 0, c: 97, g: 0, m: [["unidade (5 g)", 5]] },
  { n: "Bala Mentos (rolinho)", kcal: 390, p: 0, c: 90, g: 2.5, m: [["unidade (3 g)", 3], ["rolo (37 g)", 37]] },
  { n: "Bala Halls cereja", kcal: 395, p: 0, c: 98, g: 0, m: [["unidade (2,5 g)", 2.5], ["pacote (28 g)", 28]] },
  { n: "Pirulito Chupa Chups", kcal: 390, p: 0, c: 97, g: 0, m: [["unidade (12 g)", 12]] },
  { n: "Pirulito Pop (Dori)", kcal: 385, p: 0, c: 96, g: 0, m: [["unidade (10 g)", 10]] },
  { n: "Chiclete Bubbaloo (Adams)", kcal: 300, p: 0, c: 75, g: 0, m: [["unidade (5 g)", 5]] },
  { n: "Marshmallow Fini", kcal: 330, p: 3, c: 80, g: 0, m: [["unidade (7 g)", 7], ["porção (30 g)", 30]] },

  // Balas Fini. O Bananas tem rótulo conferido — 351 kcal, 83 g de carboidrato
  // (59 de açúcares), 4,4 g de proteína (é a gelatina) e zero gordura por 100 g,
  // com porção de 20 g valendo três balas e meia. Os outros de goma seguem a
  // mesma família de formulação; os de marshmallow têm menos gelatina e por isso
  // menos proteína.
  { n: "Bala de gelatina Fini Bananas", kcal: 351, p: 4.4, c: 83, g: 0, m: [["unidade (6 g)", 6], ["porção (20 g)", 20], ["pacote (90 g)", 90], ["pacote grande (500 g)", 500]] },
  { n: "Bala de gelatina Fini Dentaduras", kcal: 345, p: 5.5, c: 81, g: 0, m: [["unidade (6 g)", 6], ["porção (20 g)", 20], ["pacote (90 g)", 90], ["pacote grande (500 g)", 500]] },
  { n: "Bala de gelatina Fini Minhocas", kcal: 345, p: 5.5, c: 81, g: 0, m: [["unidade (6 g)", 6], ["porção (20 g)", 20], ["pacote (90 g)", 90], ["pacote grande (500 g)", 500]] },
  { n: "Bala de gelatina Fini Ursinhos", kcal: 345, p: 5.5, c: 81, g: 0, m: [["unidade (6 g)", 6], ["porção (20 g)", 20], ["pacote (90 g)", 90], ["pacote grande (500 g)", 500]] },
  { n: "Bala de gelatina Fini Morangos", kcal: 345, p: 5, c: 82, g: 0, m: [["unidade (6 g)", 6], ["porção (20 g)", 20], ["pacote (90 g)", 90], ["pacote grande (500 g)", 500]] },
  { n: "Bala de gelatina Fini Melancia", kcal: 345, p: 5, c: 82, g: 0, m: [["unidade (6 g)", 6], ["porção (20 g)", 20], ["pacote (90 g)", 90], ["pacote grande (500 g)", 500]] },
  { n: "Bala de gelatina Fini Aros (argolas de frutas)", kcal: 340, p: 4.5, c: 82, g: 0, m: [["unidade (6 g)", 6], ["porção (20 g)", 20], ["pacote (90 g)", 90], ["pacote grande (500 g)", 500]] },
  { n: "Bala de gelatina Fini Cerejas", kcal: 345, p: 5, c: 82, g: 0, m: [["unidade (6 g)", 6], ["porção (20 g)", 20], ["pacote (90 g)", 90], ["pacote grande (500 g)", 500]] },
  { n: "Bala de gelatina Fini Tubes tutti-frutti", kcal: 335, p: 5, c: 78, g: 0, m: [["unidade (6 g)", 6], ["porção (20 g)", 20], ["pacote (90 g)", 90], ["pacote grande (500 g)", 500]] },
  { n: "Bala Fini Beijos chocolate (marshmallow)", kcal: 345, p: 3, c: 79, g: 2.5, m: [["unidade (7 g)", 7], ["porção (20 g)", 20], ["pacote (80 g)", 80]] },
  { n: "Bala Fini Ovinhos (marshmallow)", kcal: 330, p: 3, c: 80, g: 0, m: [["unidade (7 g)", 7], ["porção (20 g)", 20], ["pacote (80 g)", 80]] },
  { n: "Bala Fini ácida (sour, sortida)", kcal: 340, p: 4.5, c: 82, g: 0, m: [["unidade (6 g)", 6], ["porção (20 g)", 20], ["pacote (90 g)", 90], ["pacote grande (500 g)", 500]] },

  // Gelatina em pó da collab Dr. Oetker × Fini, nos três sabores das balas. O
  // sachê de 20 g rende 500 ml, então a versão PREPARADA é o que se come de
  // fato — a em pó fica para quem pesa o sachê.
  { n: "Gelatina em pó Dr. Oetker Bananas Fini (sachê 20 g)", kcal: 370, p: 8, c: 85, g: 0, m: [["sachê (20 g)", 20], ["colher de sopa (10 g)", 10]] },
  { n: "Gelatina em pó Dr. Oetker Dentaduras Fini (sachê 20 g)", kcal: 370, p: 8, c: 85, g: 0, m: [["sachê (20 g)", 20], ["colher de sopa (10 g)", 10]] },
  { n: "Gelatina em pó Dr. Oetker Beijos Fini (sachê 20 g)", kcal: 370, p: 8, c: 85, g: 0, m: [["sachê (20 g)", 20], ["colher de sopa (10 g)", 10]] },
  { n: "Gelatina Dr. Oetker Bananas Fini, preparada", kcal: 15, p: 0.3, c: 3.4, g: 0, l: 1, m: [["taça (125 ml)", 125], ["porção (100 ml)", 100], ["receita inteira (500 ml)", 500]] },
  { n: "Gelatina Dr. Oetker Dentaduras Fini, preparada", kcal: 15, p: 0.3, c: 3.4, g: 0, l: 1, m: [["taça (125 ml)", 125], ["porção (100 ml)", 100], ["receita inteira (500 ml)", 500]] },
  { n: "Gelatina Dr. Oetker Beijos Fini, preparada", kcal: 15, p: 0.3, c: 3.4, g: 0, l: 1, m: [["taça (125 ml)", 125], ["porção (100 ml)", 100], ["receita inteira (500 ml)", 500]] },
  { n: "Jujuba (bala de goma açucarada)", kcal: 340, p: 0, c: 85, g: 0, m: [["unidade (5 g)", 5], ["porção (30 g)", 30]] },
  { n: "Bala de leite caseira (leite ninho)", kcal: 390, p: 3, c: 78, g: 7, m: [["unidade (8 g)", 8]] },
  // ---- Gelaterias: gelato italiano por sabor (tamanhos da casquinha/pote) ----
  // Medidas usuais das lojas: pequeno ~100 g, médio ~150 g, grande ~200 g.
  // Tamanhos da casa, como estão no cardápio: pequeno (110-130 g, até 2
  // sabores), médio (130-150 g), grande (150-170 g) e massimo (~300 g, o maior
  // copinho, até 4 sabores). Os três primeiros entram pelo meio da faixa.
  //
  // Os potes de viagem são vendidos por volume, então o peso sai de uma
  // conversão: gelato artesanal tem pouco overrun e fica perto de 0,75 g/ml
  // (sorvete industrial, cheio de ar, fica na metade disso). É o único número
  // aqui que não vem do cardápio — o rótulo mostra o ml, que é o que a pessoa
  // compra, e a conta usa a grama estimada.
  { n: "Gelato Bacio di Latte Bacio (avelã com chocolate)", kcal: 255, p: 4.5, c: 27, g: 14, m: [["pequeno (120 g)", 120], ["médio (140 g)", 140], ["grande (160 g)", 160], ["massimo (300 g)", 300], ["pote Maxi (250 ml)", 188], ["pote Solo (490 ml)", 368], ["pote Amici (630 ml)", 473], ["pote Famiglia (1,3 L)", 975]] },
  { n: "Gelato Bacio di Latte pistacchio (pistache)", kcal: 250, p: 5, c: 25, g: 14, m: [["pequeno (120 g)", 120], ["médio (140 g)", 140], ["grande (160 g)", 160], ["massimo (300 g)", 300], ["pote Maxi (250 ml)", 188], ["pote Solo (490 ml)", 368], ["pote Amici (630 ml)", 473], ["pote Famiglia (1,3 L)", 975]] },
  { n: "Gelato Bacio di Latte nocciola (avelã)", kcal: 245, p: 4.5, c: 26, g: 13.5, m: [["pequeno (120 g)", 120], ["médio (140 g)", 140], ["grande (160 g)", 160], ["massimo (300 g)", 300], ["pote Maxi (250 ml)", 188], ["pote Solo (490 ml)", 368], ["pote Amici (630 ml)", 473], ["pote Famiglia (1,3 L)", 975]] },
  { n: "Gelato Bacio di Latte stracciatella", kcal: 240, p: 4, c: 27, g: 13, m: [["pequeno (120 g)", 120], ["médio (140 g)", 140], ["grande (160 g)", 160], ["massimo (300 g)", 300], ["pote Maxi (250 ml)", 188], ["pote Solo (490 ml)", 368], ["pote Amici (630 ml)", 473], ["pote Famiglia (1,3 L)", 975]] },
  { n: "Gelato Bacio di Latte doce de leite", kcal: 245, p: 4, c: 33, g: 10.5, m: [["pequeno (120 g)", 120], ["médio (140 g)", 140], ["grande (160 g)", 160], ["massimo (300 g)", 300], ["pote Maxi (250 ml)", 188], ["pote Solo (490 ml)", 368], ["pote Amici (630 ml)", 473], ["pote Famiglia (1,3 L)", 975]] },
  { n: "Gelato Bacio di Latte chocolate belga", kcal: 250, p: 4.5, c: 30, g: 12.5, m: [["pequeno (120 g)", 120], ["médio (140 g)", 140], ["grande (160 g)", 160], ["massimo (300 g)", 300], ["pote Maxi (250 ml)", 188], ["pote Solo (490 ml)", 368], ["pote Amici (630 ml)", 473], ["pote Famiglia (1,3 L)", 975]] },
  { n: "Gelato Bacio di Latte creme (fior di latte)", kcal: 220, p: 4, c: 26, g: 11, m: [["pequeno (120 g)", 120], ["médio (140 g)", 140], ["grande (160 g)", 160], ["massimo (300 g)", 300], ["pote Maxi (250 ml)", 188], ["pote Solo (490 ml)", 368], ["pote Amici (630 ml)", 473], ["pote Famiglia (1,3 L)", 975]] },
  { n: "Gelato Bacio di Latte morango", kcal: 200, p: 3, c: 28, g: 8.5, m: [["pequeno (120 g)", 120], ["médio (140 g)", 140], ["grande (160 g)", 160], ["massimo (300 g)", 300], ["pote Maxi (250 ml)", 188], ["pote Solo (490 ml)", 368], ["pote Amici (630 ml)", 473], ["pote Famiglia (1,3 L)", 975]] },
  { n: "Gelato Bacio di Latte cookies", kcal: 265, p: 4.5, c: 31, g: 14, m: [["pequeno (120 g)", 120], ["médio (140 g)", 140], ["grande (160 g)", 160], ["massimo (300 g)", 300], ["pote Maxi (250 ml)", 188], ["pote Solo (490 ml)", 368], ["pote Amici (630 ml)", 473], ["pote Famiglia (1,3 L)", 975]] },
  { n: "Gelato Bacio di Latte Nutella", kcal: 275, p: 4.5, c: 30, g: 15.5, m: [["pequeno (120 g)", 120], ["médio (140 g)", 140], ["grande (160 g)", 160], ["massimo (300 g)", 300], ["pote Maxi (250 ml)", 188], ["pote Solo (490 ml)", 368], ["pote Amici (630 ml)", 473], ["pote Famiglia (1,3 L)", 975]] },
  { n: "Gelato Bacio di Latte café", kcal: 225, p: 4, c: 27, g: 11.5, m: [["pequeno (120 g)", 120], ["médio (140 g)", 140], ["grande (160 g)", 160], ["massimo (300 g)", 300], ["pote Maxi (250 ml)", 188], ["pote Solo (490 ml)", 368], ["pote Amici (630 ml)", 473], ["pote Famiglia (1,3 L)", 975]] },
  { n: "Sorbet Bacio di Latte limão siciliano", kcal: 130, p: 0, c: 32, g: 0, m: [["pequeno (120 g)", 120], ["médio (140 g)", 140], ["grande (160 g)", 160], ["massimo (300 g)", 300], ["pote Maxi (250 ml)", 188], ["pote Solo (490 ml)", 368], ["pote Amici (630 ml)", 473], ["pote Famiglia (1,3 L)", 975]] },
  { n: "Sorbet Bacio di Latte frutas vermelhas", kcal: 135, p: 0.3, c: 33, g: 0, m: [["pequeno (120 g)", 120], ["médio (140 g)", 140], ["grande (160 g)", 160], ["massimo (300 g)", 300], ["pote Maxi (250 ml)", 188], ["pote Solo (490 ml)", 368], ["pote Amici (630 ml)", 473], ["pote Famiglia (1,3 L)", 975]] },

  // Linha Bacio Zero: gelatos SEM ADIÇÃO de açúcar, nos três clássicos. As
  // calorias são as divulgadas no lançamento, por porção de 60 g — pistacchio
  // 81, cioccolato 89 e doce de leite 100 —, aqui convertidas para 100 g. Os
  // macros são estimados em cima delas: sem o açúcar, o carboidrato que sobra é
  // lactose mais o poliol do adoçante, e a gordura segue o leite e o creme da
  // base tradicional.
  { n: "Gelato Bacio di Latte Zero pistacchio (pistache, sem açúcar)", kcal: 135, p: 5, c: 11, g: 8, m: [["pequeno (120 g)", 120], ["médio (140 g)", 140], ["grande (160 g)", 160], ["massimo (300 g)", 300], ["porção do rótulo (60 g)", 60], ["pote Maxi (250 ml)", 188], ["pote Solo (490 ml)", 368], ["pote Amici (630 ml)", 473], ["pote Famiglia (1,3 L)", 975]] },
  { n: "Gelato Bacio di Latte Zero cioccolato (chocolate, sem açúcar)", kcal: 148, p: 4.5, c: 12, g: 9, m: [["pequeno (120 g)", 120], ["médio (140 g)", 140], ["grande (160 g)", 160], ["massimo (300 g)", 300], ["porção do rótulo (60 g)", 60], ["pote Maxi (250 ml)", 188], ["pote Solo (490 ml)", 368], ["pote Amici (630 ml)", 473], ["pote Famiglia (1,3 L)", 975]] },
  { n: "Gelato Bacio di Latte Zero doce de leite (sem açúcar)", kcal: 167, p: 5, c: 17, g: 9, m: [["pequeno (120 g)", 120], ["médio (140 g)", 140], ["grande (160 g)", 160], ["massimo (300 g)", 300], ["porção do rótulo (60 g)", 60], ["pote Maxi (250 ml)", 188], ["pote Solo (490 ml)", 368], ["pote Amici (630 ml)", 473], ["pote Famiglia (1,3 L)", 975]] },

  // Milkshake Pro + Zero: gelato zero com whey. Da marca vêm o volume (410 ml)
  // e os 30 g de proteína por copo; o resto é estimativa, e é por isso que o
  // valor calórico aqui não tem a mesma confiança dos gelatos acima.
  { n: "Milkshake Bacio di Latte Pro + Zero pistacchio (pistache, 30 g proteína)", kcal: 76, p: 7.3, c: 6, g: 2.4, l: 1, m: [["copo (410 ml)", 410]] },
  { n: "Milkshake Bacio di Latte Pro + Zero cioccolato (chocolate, 30 g proteína)", kcal: 79, p: 7.3, c: 6.6, g: 2.4, l: 1, m: [["copo (410 ml)", 410]] },
  { n: "Milkshake Bacio di Latte Pro + Zero doce de leite (30 g proteína)", kcal: 83, p: 7.3, c: 7.6, g: 2.4, l: 1, m: [["copo (410 ml)", 410]] },
  { n: "Casquinha de gelato (cone, sem o sorvete)", kcal: 400, p: 7, c: 78, g: 6, m: [["unidade (15 g)", 15]] },
  { n: "Gelato italiano de gelateria (média dos sabores)", kcal: 240, p: 4, c: 28, g: 12.5, m: [["pequeno (100 g)", 100], ["médio (150 g)", 150], ["grande (200 g)", 200], ["bola (60 g)", 60]] },
  { n: "Gelato Häagen-Dazs (pote)", kcal: 260, p: 4.5, c: 26, g: 15, m: [["pote (100 ml)", 55], ["bola (60 g)", 60], ["pote (473 ml)", 260]] },
  { n: "Sorvete Ben & Jerry's (pote)", kcal: 265, p: 4.5, c: 30, g: 14, m: [["bola (60 g)", 60], ["pote (458 ml)", 250]] },
  // ---- Garoto: linha de tabletes e bombons ----
  { n: "Chocolate Garoto Chocobiscuit ao leite", kcal: 515, p: 6.5, c: 63, g: 26, m: [["barra (80 g)", 80], ["porção (20 g)", 20]] },
  { n: "Chocolate Garoto Chocobiscuit branco", kcal: 525, p: 6, c: 63, g: 27, m: [["barra (80 g)", 80], ["porção (20 g)", 20]] },
  { n: "Chocolate Garoto crocante (barra)", kcal: 530, p: 7, c: 60, g: 28, m: [["barra (80 g)", 80], ["quadrado (10 g)", 10]] },
  { n: "Chocolate Garoto branco (barra)", kcal: 550, p: 6, c: 58, g: 32, m: [["barra (80 g)", 80], ["quadrado (10 g)", 10]] },
  { n: "Chocolate Garoto meio amargo (barra)", kcal: 500, p: 5.5, c: 57, g: 28, m: [["barra (80 g)", 80], ["quadrado (10 g)", 10]] },
  { n: "Bombom Garoto sortido (caixa, unidade)", kcal: 500, p: 5.5, c: 58, g: 27, m: [["unidade (14 g)", 14], ["caixa (250 g)", 250]] },

  // ---- Squeezes de fruta (sachês) ----
  // Papapá e similares: purê de fruta em sachê, sem açúcar adicionado
  { n: "Papapá cacau com banana (squeeze de fruta)", kcal: 85, p: 1.5, c: 18, g: 1, m: [["sachê (100 g)", 100]] },
  { n: "Papapá banana com aveia (squeeze de fruta)", kcal: 80, p: 1.2, c: 17.5, g: 0.7, m: [["sachê (100 g)", 100]] },
  { n: "Papapá maçã (squeeze de fruta)", kcal: 60, p: 0.3, c: 15, g: 0, m: [["sachê (100 g)", 100]] },
  { n: "Squeeze de fruta 100% (sachê, média)", kcal: 70, p: 0.5, c: 17, g: 0.2, m: [["sachê (90 g)", 90], ["sachê (100 g)", 100]] },
  { n: "Fruta&Co purê de frutas (sachê)", kcal: 65, p: 0.4, c: 16, g: 0.1, m: [["sachê (90 g)", 90]] },
  // ---- Papapá: biscoitos integrais (linha de cookies com fruta/cacau) ----
  { n: "Biscoito Papapá cacau com banana", kcal: 445, p: 6.5, c: 66, g: 16.5, m: [["pacote (30 g)", 30], ["unidade (8 g)", 8]] },
  { n: "Biscoito Papapá banana com aveia", kcal: 440, p: 6.5, c: 67, g: 15.5, m: [["pacote (30 g)", 30], ["unidade (8 g)", 8]] },
  { n: "Biscoito Papapá maçã com canela", kcal: 435, p: 6, c: 68, g: 15, m: [["pacote (30 g)", 30], ["unidade (8 g)", 8]] },
  { n: "Biscoito Papapá coco", kcal: 450, p: 6, c: 65, g: 18, m: [["pacote (30 g)", 30], ["unidade (8 g)", 8]] },
  { n: "Biscoito integral de cacau com banana (média)", kcal: 440, p: 6.5, c: 67, g: 15.5, m: [["pacote (30 g)", 30], ["unidade (8 g)", 8]] },
  // ---- Cacau Show ----,

  // ---- Arcor: guloseimas e a linha de biscoitos Aymoré/Triunfo ----
  { n: 'Bala 7Belo (Arcor)', kcal: 380, p: 0, c: 90, g: 1, m: [['unidade (5 g)', 5], ['pacote (100 g)', 100]] },
  { n: 'Bala Poosh recheada (Arcor)', kcal: 370, p: 0, c: 90, g: 0.5, m: [['unidade (5 g)', 5]] },
  { n: 'Big Big chiclete (Arcor)', kcal: 360, p: 0, c: 89, g: 0.3, m: [['unidade (4,5 g)', 4.5]] },
  { n: 'Biscoito Aymoré maisena (Arcor)', kcal: 440, p: 7, c: 75, g: 12, m: [['unidade (6 g)', 6], ['pacote (200 g)', 200]] },
  { n: 'Biscoito Aymoré cream cracker (Arcor)', kcal: 430, p: 9, c: 68, g: 13, m: [['unidade (7 g)', 7], ['pacote (200 g)', 200]] },
  { n: 'Biscoito Aymoré água e sal (Arcor)', kcal: 435, p: 9, c: 69, g: 13.5, m: [['unidade (7 g)', 7], ['pacote (200 g)', 200]] },
  { n: 'Rosquinha Aymoré chocolate (Arcor)', kcal: 450, p: 6, c: 74, g: 14, m: [['unidade (6 g)', 6], ['pacote (100 g)', 100]] },
  { n: 'Rosquinha Aymoré coco (Arcor)', kcal: 455, p: 6, c: 73, g: 15, m: [['unidade (6 g)', 6], ['pacote (100 g)', 100]] },
  { n: 'Biscoito recheado Aymoré chocolate (Arcor)', kcal: 470, p: 5.5, c: 68, g: 19, m: [['unidade (12 g)', 12], ['pacote (100 g)', 100]] },
  { n: 'Wafer Aymoré chocolate (Arcor)', kcal: 500, p: 5, c: 65, g: 24, m: [['unidade (12 g)', 12], ['pacote (100 g)', 100]] },
  { n: 'Biscoito Triunfo recheado chocolate (Arcor)', kcal: 470, p: 5.5, c: 68, g: 19, m: [['unidade (12 g)', 12], ['pacote (130 g)', 130]] },
  { n: 'Biscoito Triunfo maria (Arcor)', kcal: 435, p: 7, c: 76, g: 11, m: [['unidade (6 g)', 6], ['pacote (200 g)', 200]] },
];
