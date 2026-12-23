# Architecture

## Modules

| Module | Responsibility |
| --- | --- |
| `exceptions-core` | Framework-independent runtime exceptions |
| `exceptions-spring-boot-starter` | Spring MVC exception handler and auto-configuration |

## Exceptions

Package: `cz.kso.fabric.common.exceptions`

| Exception | HTTP status | Responsibility |
| --- | --- | --- |
| `BadRequestException` | 400 Bad Request | Invalid request |
| `NotFoundException` | 404 Not Found | Missing resource |
| `ConflictException` | 409 Conflict | Conflict with current resource state |
| `ChecksumMismatchException` | 422 Unprocessable Content | Invalid checksum |
| `InsufficientStorageException` | 507 Insufficient Storage | Insufficient storage capacity |

All core exceptions extend `RuntimeException`. The core module has no Spring dependency.

## Runtime behavior

- The starter depends on the core module, Spring MVC and Jakarta Validation support.
- `ExceptionsAutoConfiguration` applies to servlet web applications.
- `GlobalExceptionHandler` is registered if a bean of that type is not already present.
- The handler maps the listed exceptions to `ProblemDetail` with the corresponding status and exception message.
- `jakarta.validation.ConstraintViolationException` is additionally mapped to HTTP 400.
- Other validation errors, unexpected exceptions and service-specific exceptions are not handled by this library.

## Boundaries

- Services determine when an exception should be thrown.
- Exception messages may appear in HTTP responses; do not include sensitive data.
- The library does not define business validation, authorization or domain-specific error handling.
