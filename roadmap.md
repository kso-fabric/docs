# Fabric Roadmap

## Overview

Fabric is a modular ecosystem of independent services, shared libraries and applications designed to provide reusable infrastructure for personal projects.

Development is divided into incremental phases. Each component should remain independently deployable, maintainable and focused on its primary responsibility.

## Phase 0 — Foundation

- [x] GitHub organization
- [x] Raspberry Pi hosting environment
- [x] Oracle Cloud gateway
- [x] WireGuard network
- [x] Domain and HTTPS configuration
- [x] Reverse proxy configuration
- [x] Docker-based deployment
- [x] Shared CI/CD workflows
- [x] Maven package registry
- [x] Docker container registry
- [x] Documentation portal
- [x] Automated OpenAPI versioning
- [x] Service Info library
- [ ] Fabric CA
- [ ] PKI Library
- [ ] Centralized logging
- [ ] Automated backups
- [ ] Infrastructure monitoring

## Phase 1 — Storage

Centralized file and directory management.

- [x] Service architecture
- [x] OpenAPI specification
- [x] Database model
- [x] Backend MVP
- [x] File and directory management
- [x] File upload and download
- [x] Metadata and tags
- [x] Storage integrity verification
- [x] Automated build and deployment
- [x] Initial production deployment
- [ ] Authentication Server integration
- [ ] Resource-level authorization
- [ ] Automated data backups
- [ ] Production-ready release

## Phase 2 — Authentication Server

Centralized authentication and authorization.

- [x] Service architecture
- [x] Initial OpenAPI specification
- [x] Initial database model
- [x] Authentication and authorization design
  - [x] Service-level permissions
  - [x] JWT
  - [x] mTLS
  - [x] Bootstrap
  - [x] Password policy
  - [x] Token lifecycle
  - [x] OAuth2 clients and SSO (remaining proposals documented)
  - [x] Management authorization
- [ ] Backend implementation
- [ ] User management
- [ ] Credential management
- [ ] Service registration
- [ ] JWT issuance and validation
- [ ] Automatic signing key rotation
- [ ] TPM signing integration
- [ ] Token lifecycle management
- [ ] Service-level authorization
- [ ] Resource-level authorization
- [ ] Service-to-service authentication
- [ ] Integration with existing services
- [ ] Next API contract revision (last-administrator conflict responses; verify permission-definition endpoints)

### Future extensions (outside MVP)

- [ ] Key-based user credentials for automation (public key / certificate; protocol TBD)
- [ ] Personal Access Tokens (PAT)
- [ ] Online Fabric CA Service (proposed): user certificate enrollment, GUI/CLI and AS credential integration
- [ ] Multi-factor authentication (proposed)

## Phase 3 — Mizar Backend

Remote astrophotography processing and automated image stacking.

- [ ] Service architecture
- [ ] OpenAPI specification
- [ ] Database model
- [ ] Storage integration
- [ ] Processing engine abstraction
- [ ] Siril processing engine
- [ ] Processing job management
- [ ] Automated image stacking
- [ ] Preview generation
- [ ] Processing progress reporting
- [ ] Notifications Service integration

## Phase 4 — Notifications Service

Centralized notification and reminder management.

- [x] Offline Android application
- [ ] Service architecture
- [ ] OpenAPI specification
- [ ] Database model
- [ ] Backend implementation
- [ ] Notification scheduling
- [ ] Push notification delivery
- [ ] Android client integration
- [ ] Authentication Server integration

## Phase 5 — Storage GUI

Web interface for Fabric Storage.

- [x] Initial web interface
- [ ] Authentication integration
- [ ] Directory navigation
- [ ] File management
- [ ] File upload and download
- [ ] Metadata and tag management
- [ ] Resource permission management
- [ ] File previews

## Phase 6 — Deployment and Observability

Centralized service deployment, monitoring and diagnostics.

- [ ] Deployment Manager architecture
- [ ] Service discovery
- [ ] Service version tracking
- [ ] Deployment management
- [ ] Service health monitoring
- [ ] Centralized log collection
- [ ] Kibana integration
- [ ] Deployment management interface
- [ ] Automated certificate enrollment and renewal

## Phase 7 — Mizar GUI

Web interface for remote astrophotography processing.

- [ ] Storage integration
- [ ] Image selection
- [ ] Processing configuration
- [ ] Processing job submission
- [ ] Processing progress visualization
- [ ] Image preview
- [ ] Result management

## Phase 8 — Data

Generic structured data management service.

- [ ] Requirements analysis
- [ ] Service architecture
- [ ] OpenAPI specification
- [ ] Implementation

## Phase 9 — Coob

- [ ] Requirements analysis
- [ ] Service architecture
- [ ] Implementation

## Phase 10 — Wiokno

- [ ] Requirements analysis
- [ ] Service architecture
- [ ] Implementation

## Phase 11 — Authentication Server Slave

Offline authentication and authorization capabilities.

- [ ] Offline authentication architecture
- [ ] Synchronization strategy
- [ ] Local credential and permission management
- [ ] Backend implementation
- [ ] Raspberry Pi deployment
- [ ] Offline operation testing

## Independent Applications

Applications developed alongside the main Fabric ecosystem.

### Alarms

Android alarm application focused on reliable wake-up mechanisms.

- [x] Local alarm management
- [x] Recurring alarms
- [x] Persistent alarm configuration
- [x] QR-based alarm dismissal
- [ ] Vibration support
- [ ] Multiple QR checkpoint support
- [ ] Custom application graphics

## Continuous Development

Activities performed throughout the development of Fabric.

- Documentation maintenance
- Shared library development
- Security improvements
- Automated testing
- Dependency maintenance
- Infrastructure improvements
- Performance optimization
- Backup and recovery testing

---

*Go far. Get uncomfortable. Come home.*
