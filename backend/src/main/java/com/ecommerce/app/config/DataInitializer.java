package com.ecommerce.app.config;

import com.ecommerce.app.entity.Product;
import com.ecommerce.app.entity.Role;
import com.ecommerce.app.entity.User;
import com.ecommerce.app.repository.ProductRepository;
import com.ecommerce.app.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Component
@Profile("dev")
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        System.out.println("=== DataInitializer: Starting data initialization for DEV profile ===");

        // Initialize users
        initializeUsers();

        // Initialize products
        initializeProducts();

        System.out.println("=== DataInitializer: Data initialization completed successfully ===");
    }

    private void initializeUsers() {
        // Create admin user if not exists
        if (userRepository.findByEmail("adminDataInit@example.com").isEmpty()) {
            User admin = new User();
            admin.setUsername("adminDataInit");
            admin.setEmail("adminDataInit@example.com");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setRole(Role.ADMIN);
            admin.setActive(true);
            admin.setCreatedAt(LocalDateTime.now());
            admin.setUpdatedAt(LocalDateTime.now());
            userRepository.save(admin);
            System.out.println("✓ Created admin user: adminDataInit@example.com / admin123");
        } else {
            System.out.println("○ Admin user already exists: adminDataInit@example.com");
        }

        // Create regular user if not exists
        if (userRepository.findByEmail("userDataInit@example.com").isEmpty()) {
            User user = new User();
            user.setUsername("userDataInit");
            user.setEmail("userDataInit@example.com");
            user.setPassword(passwordEncoder.encode("user123"));
            user.setRole(Role.USER);
            user.setActive(true);
            user.setCreatedAt(LocalDateTime.now());
            user.setUpdatedAt(LocalDateTime.now());
            userRepository.save(user);
            System.out.println("✓ Created regular user: userDataInit@example.com / user123");
        } else {
            System.out.println("○ Regular user already exists: userDataInit@example.com");
        }
    }

    private void initializeProducts() {
        // Check if products already exist
        if (productRepository.count() > 0) {
            System.out.println("○ Products already exist in database. Skipping product initialization.");
            return;
        }

        // Product 1: Electronics - Laptop
        Product laptop = new Product();
        laptop.setName("Dell XPS 15 Laptop");
        laptop.setDescription("High-performance laptop with 15.6\" display, Intel i7 processor, 16GB RAM, 512GB SSD");
        laptop.setPrice(new BigDecimal("1299.99"));
        laptop.setStockQuantity(25);
        laptop.setCategory("Electronics");
        laptop.setBrand("Dell");
        laptop.setImageUrl("https://example.com/images/dell-xps-15.jpg");
        laptop.setActive(true);
        laptop.setCreatedAt(LocalDateTime.now());
        laptop.setUpdatedAt(LocalDateTime.now());
        productRepository.save(laptop);
        System.out.println("✓ Created product: " + laptop.getName());

        // Product 2: Clothing - T-Shirt
        Product tshirt = new Product();
        tshirt.setName("Cotton Classic T-Shirt");
        tshirt.setDescription("Comfortable 100% cotton t-shirt, available in multiple colors and sizes");
        tshirt.setPrice(new BigDecimal("19.99"));
        tshirt.setStockQuantity(150);
        tshirt.setCategory("Clothing");
        tshirt.setBrand("BasicWear");
        tshirt.setImageUrl("https://example.com/images/classic-tshirt.jpg");
        tshirt.setActive(true);
        tshirt.setCreatedAt(LocalDateTime.now());
        tshirt.setUpdatedAt(LocalDateTime.now());
        productRepository.save(tshirt);
        System.out.println("✓ Created product: " + tshirt.getName());

        // Product 3: Books - Programming Book
        Product book = new Product();
        book.setName("Spring Boot in Action");
        book.setDescription("Comprehensive guide to building modern applications with Spring Boot framework");
        book.setPrice(new BigDecimal("45.99"));
        book.setStockQuantity(50);
        book.setCategory("Books");
        book.setBrand("TechPublishers");
        book.setImageUrl("https://example.com/images/spring-boot-book.jpg");
        book.setActive(true);
        book.setCreatedAt(LocalDateTime.now());
        book.setUpdatedAt(LocalDateTime.now());
        productRepository.save(book);
        System.out.println("✓ Created product: " + book.getName());

        // Product 4: Home & Kitchen - Coffee Maker
        Product coffeeMaker = new Product();
        coffeeMaker.setName("Premium Coffee Maker");
        coffeeMaker.setDescription("12-cup programmable coffee maker with thermal carafe and auto-brew feature");
        coffeeMaker.setPrice(new BigDecimal("89.99"));
        coffeeMaker.setStockQuantity(40);
        coffeeMaker.setCategory("Home & Kitchen");
        coffeeMaker.setBrand("BrewMaster");
        coffeeMaker.setImageUrl("https://example.com/images/coffee-maker.jpg");
        coffeeMaker.setActive(true);
        coffeeMaker.setCreatedAt(LocalDateTime.now());
        coffeeMaker.setUpdatedAt(LocalDateTime.now());
        productRepository.save(coffeeMaker);
        System.out.println("✓ Created product: " + coffeeMaker.getName());

        // Product 5: Sports & Outdoors - Yoga Mat
        Product yogaMat = new Product();
        yogaMat.setName("Eco-Friendly Yoga Mat");
        yogaMat.setDescription("Non-slip, eco-friendly yoga mat with carry strap, 6mm thick, perfect for all yoga styles");
        yogaMat.setPrice(new BigDecimal("34.99"));
        yogaMat.setStockQuantity(75);
        yogaMat.setCategory("Sports & Outdoors");
        yogaMat.setBrand("ZenFit");
        yogaMat.setImageUrl("https://example.com/images/yoga-mat.jpg");
        yogaMat.setActive(true);
        yogaMat.setCreatedAt(LocalDateTime.now());
        yogaMat.setUpdatedAt(LocalDateTime.now());
        productRepository.save(yogaMat);
        System.out.println("✓ Created product: " + yogaMat.getName());

        System.out.println("✓ Successfully created 5 sample products");
    }
}
