# Configuration

## Spring Boot

- No library-specific properties are required.
- The starter registers its auto-configuration through `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`.
- Auto-configuration applies only to servlet web applications.
- The default handler is conditional on the absence of a `GlobalExceptionHandler` bean.
- Services may define additional handlers for domain-specific exceptions.

The core module does not require any configuration or Spring context.
