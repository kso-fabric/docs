# Usage

## Maven integration

The following example uses Service Info 1.0.1. Configure access to Fabric GitHub Packages before resolving the dependency and plugin.

```xml
<properties>
    <service-info.version>1.0.1</service-info.version>
    <api.version>0.2.2</api.version>
</properties>
```

Add the starter to `dependencies`:

```xml
<dependency>
    <groupId>cz.kso.fabric</groupId>
    <artifactId>service-info-spring-boot-starter</artifactId>
    <version>${service-info.version}</version>
</dependency>
```

Add the generator to `build/plugins` in the application module:

```xml
<plugin>
    <groupId>cz.kso.fabric</groupId>
    <artifactId>service-info-maven-plugin</artifactId>
    <version>${service-info.version}</version>
    <executions>
        <execution>
            <goals>
                <goal>generate-revision</goal>
            </goals>
        </execution>
    </executions>
</plugin>
```

The goal runs in `generate-resources` and writes `.revision` to the Maven build output directory (normally `target/classes`).

## Build

```bash
mvn clean package
```

## Retrieve service information

```http
GET /info HTTP/1.1
```

Example response (illustrative values):

```json
{
  "name": "Fabric Storage",
  "version": "0.2.3",
  "apiVersion": "0.2.2",
  "buildTime": "2026-12-04T12:00:00Z",
  "commit": "0123456789abcdef0123456789abcdef01234567"
}
```

The endpoint is relative to the application's context path. Configure application security separately if access must be restricted.
