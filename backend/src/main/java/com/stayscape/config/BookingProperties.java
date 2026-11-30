package com.stayscape.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;

/**
 * Externalized booking configuration properties (such as tax rate).
 */
@Configuration
@ConfigurationProperties(prefix = "stayscape.booking")
public class BookingProperties {

    private BigDecimal taxRate = BigDecimal.ZERO;

    public BigDecimal getTaxRate() {
        return taxRate;
    }

    public void setTaxRate(BigDecimal taxRate) {
        this.taxRate = taxRate != null ? taxRate : BigDecimal.ZERO;
    }
}
