package com.restaurant.oms.menu;

import com.restaurant.oms.common.ApiException;
import com.restaurant.oms.domain.Category;
import com.restaurant.oms.domain.MenuItem;
import com.restaurant.oms.menu.MenuDtos.*;
import com.restaurant.oms.repo.CategoryRepository;
import com.restaurant.oms.repo.MenuItemRepository;
import com.restaurant.oms.repo.OrderItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;

@Service @RequiredArgsConstructor
public class MenuService {
    private final CategoryRepository categories;
    private final MenuItemRepository items;
    private final OrderItemRepository orderItems;

    @Transactional(readOnly=true)
    public List<CategoryView> publicMenu() {
        return categories.findAllByOrderByDisplayOrderAscNameAsc().stream()
            .map(c -> new CategoryView(c.getId(), c.getName(), c.getDisplayOrder(),
                items.findByCategoryIdAndAvailableTrueOrderByNameAsc(c.getId()).stream().map(this::view).toList()))
            .toList();
    }

    @Transactional
    public CategoryView createCategory(CategoryRequest req) {
        if (categories.existsByNameIgnoreCase(req.name().trim())) throw ApiException.conflict("Category name already exists");
        Category c = new Category(); c.setName(req.name().trim()); c.setDisplayOrder(req.displayOrder());
        return categoryView(categories.save(c));
    }
    @Transactional
    public CategoryView updateCategory(long id, CategoryRequest req) {
        Category c = category(id);
        if (!c.getName().equalsIgnoreCase(req.name().trim()) && categories.existsByNameIgnoreCase(req.name().trim()))
            throw ApiException.conflict("Category name already exists");
        c.setName(req.name().trim()); c.setDisplayOrder(req.displayOrder()); return categoryView(c);
    }
    @Transactional
    public void deleteCategory(long id) {
        Category c = category(id);
        if (!items.findByCategoryIdOrderByNameAsc(id).isEmpty())
            throw ApiException.conflict("Category contains menu items. Move or remove the items first.");
        categories.delete(c);
    }
    @Transactional
    public ItemView createItem(ItemRequest req) { MenuItem i = new MenuItem(); apply(i, req); return view(items.save(i)); }
    @Transactional
    public ItemView updateItem(long id, ItemRequest req) { MenuItem i = item(id); apply(i, req); return view(i); }
    @Transactional
    public void deleteItem(long id) {
        MenuItem i = item(id);
        if (orderItems.existsByMenuItemId(id)) throw ApiException.conflict("This item appears in order history. Mark it unavailable instead.");
        items.delete(i);
    }
    @Transactional
    public ItemView availability(long id, boolean available) { MenuItem i = item(id); i.setAvailable(available); return view(i); }
    @Transactional
    public ItemView stock(long id, Integer quantity) { MenuItem i = item(id); i.setStockQuantity(quantity); return view(i); }

    private void apply(MenuItem i, ItemRequest r) {
        Category c = category(r.categoryId()); i.setCategory(c); i.setName(r.name().trim()); i.setDescription(r.description());
        i.setPrice(r.price()); i.setImageUrl(r.imageUrl()); if (r.available() != null) i.setAvailable(r.available());
        i.setStockQuantity(r.stockQuantity()); i.setAllergens(array(r.allergens())); i.setDietaryTags(array(r.dietaryTags()));
    }
    private String[] array(List<String> values) { return values == null ? new String[0] : values.stream().map(String::trim).distinct().toArray(String[]::new); }
    private Category category(long id) { return categories.findById(id).orElseThrow(() -> ApiException.notFound("Category not found")); }
    private MenuItem item(long id) { return items.findById(id).orElseThrow(() -> ApiException.notFound("Menu item not found")); }
    private CategoryView categoryView(Category c) { return new CategoryView(c.getId(), c.getName(), c.getDisplayOrder(),
        items.findByCategoryIdOrderByNameAsc(c.getId()).stream().map(this::view).toList()); }
    private ItemView view(MenuItem i) { return new ItemView(i.getId(), i.getName(), i.getDescription(), i.getPrice(), i.getImageUrl(), i.isAvailable(), i.getStockQuantity(),
        List.of(i.getAllergens()), List.of(i.getDietaryTags())); }
}
