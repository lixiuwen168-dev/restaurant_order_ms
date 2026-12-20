INSERT INTO categories (name, display_order) VALUES
 ('Starters',1), ('Mains',2), ('Drinks',3), ('Desserts',4);

INSERT INTO menu_items (category_id, name, description, price, is_available, allergens, dietary_tags) VALUES
 (1,'Spring Rolls','Crispy vegetable rolls with sweet chili sauce',3.50,TRUE,'{gluten}','{vegetarian}'),
 (1,'Fish Amok','Khmer steamed fish curry in banana leaf',6.00,TRUE,'{fish}','{}'),
 (2,'Beef Lok Lak','Stir-fried beef with pepper-lime dip and rice',7.50,TRUE,'{soy}','{}'),
 (2,'Vegetable Fried Rice','Wok-fried rice with seasonal vegetables',4.50,TRUE,'{soy,egg}','{vegetarian}'),
 (3,'Iced Coffee','Strong coffee with condensed milk',2.00,TRUE,'{milk}','{vegetarian}'),
 (3,'Fresh Coconut','Served in the shell',2.50,TRUE,'{}','{vegan,gluten-free}'),
 (4,'Mango Sticky Rice','Sweet sticky rice with ripe mango',3.75,TRUE,'{}','{vegan,gluten-free}');

INSERT INTO dining_tables (table_number, capacity, qr_code_url)
SELECT n, CASE WHEN n <= 6 THEN 4 ELSE 6 END, '/menu?table=' || n
FROM generate_series(1,10) AS n;
