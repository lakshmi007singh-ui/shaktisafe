package com.safety.config;

import com.safety.service.AlertService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
public class AlertStartupRunner implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AlertStartupRunner.class);

    @Autowired
    private AlertService alertService;

    @Override
    public void run(ApplicationArguments args) {
        try {
            alertService.backfillAllAlertCounts();
        } catch (Exception e) {
            log.warn("Alert count backfill skipped: {}", e.getMessage());
        }
    }
}
