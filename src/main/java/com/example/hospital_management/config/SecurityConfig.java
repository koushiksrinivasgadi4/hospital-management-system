
package com.example.hospital_management.config;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.example.hospital_management.admin.AdminDetailsService;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;

@EnableMethodSecurity
@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationProvider authenticationProvider(
            AdminDetailsService adminDetailsService,
            PasswordEncoder passwordEncoder) {

        DaoAuthenticationProvider provider =
                new DaoAuthenticationProvider(adminDetailsService);

        provider.setPasswordEncoder(passwordEncoder);

        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration configuration)
            throws Exception {

        return configuration.getAuthenticationManager();
    }

    @Bean
    public SecurityContextRepository securityContextRepository() {
        return new HttpSessionSecurityContextRepository();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(
                List.of("http://localhost:5173")
        );

        configuration.setAllowedMethods(
                List.of("GET", "POST", "PUT", "DELETE", "OPTIONS")
        );

        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            AuthenticationProvider authenticationProvider,
            SecurityContextRepository securityContextRepository)
            throws Exception {

        http
            .cors(cors -> cors.configurationSource(
                    corsConfigurationSource()
            ))
            .csrf(csrf -> csrf.disable())
            .authenticationProvider(authenticationProvider)
            .securityContext(context -> context
                    .securityContextRepository(securityContextRepository)
            )
            .authorizeHttpRequests(auth -> auth

                // Login is publicly accessible
                .requestMatchers(
                        HttpMethod.POST,
                        "/api/auth/login"
                ).permitAll()

                // Other authentication operations require login
                .requestMatchers("/api/auth/**").authenticated()

                // Allow browser CORS preflight requests
                .requestMatchers(
                        HttpMethod.OPTIONS, "/**"
                ).permitAll()

                // PATIENT PERMISSIONS
                .requestMatchers(
                        HttpMethod.GET,
                        "/api/patients/**"
                ).hasAnyRole(
                        "ADMIN", "DOCTOR", "RECEPTIONIST"
                )

                .requestMatchers(
                        HttpMethod.POST,
                        "/api/patients/**"
                ).hasAnyRole(
                        "ADMIN", "RECEPTIONIST"
                )

                .requestMatchers(
                        HttpMethod.PUT,
                        "/api/patients/**"
                ).hasAnyRole(
                        "ADMIN", "RECEPTIONIST"
                )

                .requestMatchers(
                        HttpMethod.DELETE,
                        "/api/patients/**"
                ).hasRole("ADMIN")

                // DOCTOR PERMISSIONS
                .requestMatchers(
                        HttpMethod.GET,
                        "/api/doctors/**"
                ).hasAnyRole(
                        "ADMIN", "DOCTOR", "RECEPTIONIST"
                )

                .requestMatchers(
                        "/api/doctors/**"
                ).hasRole("ADMIN")

                // APPOINTMENT PERMISSIONS
                .requestMatchers(
                        "/api/appointments/**"
                ).hasAnyRole(
                        "ADMIN", "DOCTOR", "RECEPTIONIST"
                )

                // BILLING PERMISSIONS
                .requestMatchers(
                        "/api/billing/**"
                ).hasAnyRole(
                        "ADMIN", "RECEPTIONIST"
                )

                // All other API requests require authentication
                .anyRequest().authenticated()
            )
            .formLogin(form -> form.disable())
            .httpBasic(basic -> basic.disable());

        return http.build();
    }
}
