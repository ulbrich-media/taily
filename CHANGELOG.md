# Changelog

All notable changes to Taily are documented here.

# [0.20.0](https://github.com/ulbrich-media/taily/compare/v0.19.0...v0.20.0) (2026-12-06)


### Bug Fixes

* **contracts:** polish letterhead footer, header colours and signature block ([#421](https://github.com/ulbrich-media/taily/issues/421)) ([4f659e0](https://github.com/ulbrich-media/taily/commit/4f659e0add3673cb8cac4280320bf58909a0d76a)), closes [#7c7c67](https://github.com/ulbrich-media/taily/issues/7c7c67)
* **frontend:** keep scroll position when opening or closing dialog routes ([#400](https://github.com/ulbrich-media/taily/issues/400)) ([7ea0874](https://github.com/ulbrich-media/taily/commit/7ea08743177618308ac20aca682c66a2e8a41cee))
* **rich-text:** keep spaces around marked words on save ([#391](https://github.com/ulbrich-media/taily/issues/391)) ([444c95a](https://github.com/ulbrich-media/taily/commit/444c95aca766d6d5206e56466677f8774465a44b))


### Features

* add data protection and imprint settings and pages ([#394](https://github.com/ulbrich-media/taily/issues/394)) ([0920b80](https://github.com/ulbrich-media/taily/commit/0920b8089d1fd9fa216729152c0ce52fd023a674))
* **adoptions:** add optional payment step before the contract ([#393](https://github.com/ulbrich-media/taily/issues/393)) ([ebbc146](https://github.com/ulbrich-media/taily/commit/ebbc1461daa420d67fd5ded62ee4552684a355bd))
* **animals:** track animal documents (PDF and images) ([#395](https://github.com/ulbrich-media/taily/issues/395)) ([300ccdc](https://github.com/ulbrich-media/taily/commit/300ccdc0c204e2f720d4481ea5ca6f084c413e45))
* **application-form:** rework the application form inputs and Info Blocks ([#392](https://github.com/ulbrich-media/taily/issues/392)) ([ebcff17](https://github.com/ulbrich-media/taily/commit/ebcff175b2722cfebf0d13662e7d121faca49ebe))
* **contract:** add manual signature block to contract download ([#412](https://github.com/ulbrich-media/taily/issues/412)) ([a17ccbb](https://github.com/ulbrich-media/taily/commit/a17ccbb42bbf9c2bfffde5e802dae591cf3ef2d6))
* **contract:** allow clickable links in contract bodies ([#404](https://github.com/ulbrich-media/taily/issues/404)) ([fe87f9c](https://github.com/ulbrich-media/taily/commit/fe87f9cdae4981ef0aed7d3c45109a3fe8d69f04))
* **contracts:** add letterhead core and rich text column field ([#407](https://github.com/ulbrich-media/taily/issues/407)) ([2b2c1a2](https://github.com/ulbrich-media/taily/commit/2b2c1a228596d95c5d1f9047d632ec7aaf6f6c19))
* **contracts:** add letterhead settings API and preview PDF ([#408](https://github.com/ulbrich-media/taily/issues/408)) ([e56ae8c](https://github.com/ulbrich-media/taily/commit/e56ae8cfd02b3f429619308580b360030805deed))
* **contracts:** add letterhead settings page and restricted editor ([#409](https://github.com/ulbrich-media/taily/issues/409)) ([3539d5f](https://github.com/ulbrich-media/taily/commit/3539d5fded9eae9cbc18ea00aa2d4a131c2fba2e))
* **rich-text:** add highlight mark to the RTE ([#419](https://github.com/ulbrich-media/taily/issues/419)) ([c11dd79](https://github.com/ulbrich-media/taily/commit/c11dd797bf1655f8d65d94205bece4669c096816))
* **rich-text:** add strikethrough, code, quotes and rules ([#405](https://github.com/ulbrich-media/taily/issues/405)) ([0fb3a56](https://github.com/ulbrich-media/taily/commit/0fb3a56244e6abfd9782c9d9d41aba3520b1dea8))
* **rich-text:** render editor headings as real headlines ([#411](https://github.com/ulbrich-media/taily/issues/411)) ([e200e61](https://github.com/ulbrich-media/taily/commit/e200e61d5bb768d473733d0fd1a81d29a23129f4))
* **rte:** make rich text toolbar sticky below header ([#417](https://github.com/ulbrich-media/taily/issues/417)) ([71f26b4](https://github.com/ulbrich-media/taily/commit/71f26b406a0ad4a3bf1920c658d3925078dd0a82))
* **seeder:** seed legal documents and rich text showcase ([#425](https://github.com/ulbrich-media/taily/issues/425)) ([1e005bc](https://github.com/ulbrich-media/taily/commit/1e005bcf4800938b47ce6f26ce18ecfd452dcfe2))

# [0.19.0](https://github.com/ulbrich-media/taily/compare/v0.18.1...v0.19.0) (2026-11-29)


### Bug Fixes

* **deps:** restore Psalm by bumping psalm/plugin-laravel to 4.24.0 ([#384](https://github.com/ulbrich-media/taily/issues/384)) ([422c27e](https://github.com/ulbrich-media/taily/commit/422c27e5a3ba723a8784e45e709f2c10d2f34d8b)), closes [#377](https://github.com/ulbrich-media/taily/issues/377) [#377](https://github.com/ulbrich-media/taily/issues/377)


### Features

* **animal-types:** add animal type detail page shell ([#361](https://github.com/ulbrich-media/taily/issues/361)) ([671561a](https://github.com/ulbrich-media/taily/commit/671561accfca0224c421469298fcf4ae43049ff8)), closes [#331](https://github.com/ulbrich-media/taily/issues/331)
* **animal-types:** add optional icon independent of export ([#381](https://github.com/ulbrich-media/taily/issues/381)) ([f73278c](https://github.com/ulbrich-media/taily/commit/f73278ce9ee3cf795eef8443c066cacfa7eb4dcf))
* **animal-types:** move case-file editor under animal type detail page ([#367](https://github.com/ulbrich-media/taily/issues/367)) ([918bfa2](https://github.com/ulbrich-media/taily/commit/918bfa2e2b9bd2f8fbdf57048379e6defe1d2eef))
* **animal-types:** move contract templates under animal type detail page ([#366](https://github.com/ulbrich-media/taily/issues/366)) ([f1be4ea](https://github.com/ulbrich-media/taily/commit/f1be4ea62dd00dc0b8124450bbfcd43045e832b8))
* **animal-types:** move medical tests under animal type detail page ([#365](https://github.com/ulbrich-media/taily/issues/365)) ([c3c8a56](https://github.com/ulbrich-media/taily/commit/c3c8a56f6fb5633c2e57f91cff6b32c7263380c1))
* **animal-types:** move vaccinations under animal type detail page ([#363](https://github.com/ulbrich-media/taily/issues/363)) ([9dca747](https://github.com/ulbrich-media/taily/commit/9dca747b5c49f051c562bf2b96ee57605971e0f2))
* **animal-types:** rework the animal type detail pages ([#375](https://github.com/ulbrich-media/taily/issues/375)) ([33cf227](https://github.com/ulbrich-media/taily/commit/33cf2278559bfbca0355cf1077398dddb76e7425)), closes [#363](https://github.com/ulbrich-media/taily/issues/363)
* **case-file-catalogue:** add preview mode to the catalogue editor ([#368](https://github.com/ulbrich-media/taily/issues/368)) ([6ac303e](https://github.com/ulbrich-media/taily/commit/6ac303e131cf82c4402f09169874f8f2974e0de7))
* **public-api:** add website url callback for animals ([#360](https://github.com/ulbrich-media/taily/issues/360)) ([c2a8fab](https://github.com/ulbrich-media/taily/commit/c2a8fabce679feaef89c7bd38c63ab28ad55b6bf))
* **rich-text:** add backend rich text module and migrate fields to JSON ([#371](https://github.com/ulbrich-media/taily/issues/371)) ([5b96e2b](https://github.com/ulbrich-media/taily/commit/5b96e2b59479b7edf238f338bc78dd1fde9eee4f))
* **rich-text:** add rich text editor and viewer to the frontend ([#376](https://github.com/ulbrich-media/taily/issues/376)) ([a1d5853](https://github.com/ulbrich-media/taily/commit/a1d58539e95c0ce98ba9bd61eb1b1867d3487ef6))
* **rich-text:** rework editor toolbar and link editing ([#382](https://github.com/ulbrich-media/taily/issues/382)) ([a15662f](https://github.com/ulbrich-media/taily/commit/a15662f1f729f2ddbbb065dbe5be1f44036498db))

## [0.18.1](https://github.com/ulbrich-media/taily/compare/v0.18.0...v0.18.1) (2026-11-26)


### Bug Fixes

* **tiervermittlung:** keep animals in Germany without zip or city out of the export ([#357](https://github.com/ulbrich-media/taily/issues/357)) ([0278d8f](https://github.com/ulbrich-media/taily/commit/0278d8fda8213b2cd6d3799b7dc120c383303116)), closes [#355](https://github.com/ulbrich-media/taily/issues/355)

# [0.18.0](https://github.com/ulbrich-media/taily/compare/v0.17.2...v0.18.0) (2026-11-26)


### Bug Fixes

* call formatMedia on resource in PublicAnimalResource ([#354](https://github.com/ulbrich-media/taily/issues/354)) ([f3a1c6c](https://github.com/ulbrich-media/taily/commit/f3a1c6ccf159574c37e51a661ae5f59a8eaa1f42))


### Features

* **adoption:** let the mediator accept or decline an application ([#351](https://github.com/ulbrich-media/taily/issues/351)) ([7648a73](https://github.com/ulbrich-media/taily/commit/7648a73499ad11465d4be9fb251bda9cd455ee82))
* **tiervermittlung:** export real zip and city for animals in Germany ([#355](https://github.com/ulbrich-media/taily/issues/355)) ([ad0396c](https://github.com/ulbrich-media/taily/commit/ad0396cfa4c7ecc378c76688e9b3dbc0723a3730))

## [0.17.2](https://github.com/ulbrich-media/taily/compare/v0.17.1...v0.17.2) (2026-11-25)


### Bug Fixes

* **case-file-catalogue:** unstick field form after choice errors ([#346](https://github.com/ulbrich-media/taily/issues/346)) ([4221930](https://github.com/ulbrich-media/taily/commit/4221930ff8a5936ff20496fce0d95c59f4e0714b))
* register contract-signing-document disk ([#349](https://github.com/ulbrich-media/taily/issues/349)) ([ef6db62](https://github.com/ulbrich-media/taily/commit/ef6db6211e2cab0293c8a6ae6f81d76c2e33aac9))
* stop N+1 on person roles in nested lists ([#348](https://github.com/ulbrich-media/taily/issues/348)) ([6a23616](https://github.com/ulbrich-media/taily/commit/6a23616930e0a1a38c91cfa54f2980ca10c8b092))

## [0.17.1](https://github.com/ulbrich-media/taily/compare/v0.17.0...v0.17.1) (2026-11-25)


### Bug Fixes

* **apply:** harden select against page translation, honest error screen ([#340](https://github.com/ulbrich-media/taily/issues/340)) ([950849d](https://github.com/ulbrich-media/taily/commit/950849dfa446fd92aec0e8bd905fb9639c582136))
* limit data the Sentry SDKs collect ([#338](https://github.com/ulbrich-media/taily/issues/338)) ([f72537b](https://github.com/ulbrich-media/taily/commit/f72537bcf9baecd30ab5858c8fd16598ffc78a68))
* report backend exceptions to Sentry on installs ([#339](https://github.com/ulbrich-media/taily/issues/339)) ([7915f6d](https://github.com/ulbrich-media/taily/commit/7915f6dbe6c217a19f6d28a7663b8ca69b431560))

# [0.17.0](https://github.com/ulbrich-media/taily/compare/v0.16.0...v0.17.0) (2026-11-22)


### Features

* add optional Sentry error monitoring and user feedback ([#333](https://github.com/ulbrich-media/taily/issues/333)) ([ca6d4c6](https://github.com/ulbrich-media/taily/commit/ca6d4c6235953979b3682b2b1f3310465f956511))

# [0.16.0](https://github.com/ulbrich-media/taily/compare/v0.15.0...v0.16.0) (2026-11-22)


### Features

* adoption case file, contract templates and applicant portal ([#307](https://github.com/ulbrich-media/taily/issues/307)) ([b8ed333](https://github.com/ulbrich-media/taily/commit/b8ed33399fb81d330d55eea07c71aa654677b71a))
* **tiervermittlung:** show export problems on export page and sidebar ([#306](https://github.com/ulbrich-media/taily/issues/306)) ([6f8fe24](https://github.com/ulbrich-media/taily/commit/6f8fe24d8315f63b279a4fef406d5f0b2cadd10b))

# [0.15.0](https://github.com/ulbrich-media/taily/compare/v0.14.1...v0.15.0) (2026-11-20)


### Bug Fixes

* **media:** accept large animal uploads and return 422 for rejected files ([#302](https://github.com/ulbrich-media/taily/issues/302)) ([9e0fc55](https://github.com/ulbrich-media/taily/commit/9e0fc55be0dce1771e5ad11d5b0d4e4b9c078aed))
* register scheduled tasks and middleware in the service provider ([#288](https://github.com/ulbrich-media/taily/issues/288)) ([49e00b7](https://github.com/ulbrich-media/taily/commit/49e00b7ff163a8a185c592d41a52f1a49eda0c8a))


### Features

* **animals:** add optional publish_title field ([#287](https://github.com/ulbrich-media/taily/issues/287)) ([3db343e](https://github.com/ulbrich-media/taily/commit/3db343e0a2d89060f2e981333ddb262767fbf673)), closes [#286](https://github.com/ulbrich-media/taily/issues/286)
* **animals:** generate unique user-facing animal numbers ([#304](https://github.com/ulbrich-media/taily/issues/304)) ([d837371](https://github.com/ulbrich-media/taily/commit/d8373713d1e10317608d76c01528a6b7eff9678e))
* **export:** add export settings page with compatibleWith mapping ([#298](https://github.com/ulbrich-media/taily/issues/298)) ([8b5c707](https://github.com/ulbrich-media/taily/commit/8b5c707980a3aa140f76375a8119599959d83227))
* **tiervermittlung:** append traits to exported description ([#295](https://github.com/ulbrich-media/taily/issues/295)) ([805ee44](https://github.com/ulbrich-media/taily/commit/805ee4450d66339a00ed98fdf661b772c54f6bad))
* **tiervermittlung:** export one video per animal ([#296](https://github.com/ulbrich-media/taily/issues/296)) ([96c1e21](https://github.com/ulbrich-media/taily/commit/96c1e21c978cd19462dbd8d637058e1c831671bb))
* **tiervermittlung:** only send zip and city for animals in Germany ([#297](https://github.com/ulbrich-media/taily/issues/297)) ([7fbb449](https://github.com/ulbrich-media/taily/commit/7fbb449646628ffd4176488b17c83aacb8682c64))

## [0.14.1](https://github.com/ulbrich-media/taily/compare/v0.14.0...v0.14.1) (2026-11-19)


### Bug Fixes

* **animals:** save current_location when creating an animal ([#283](https://github.com/ulbrich-media/taily/issues/283)) ([5149b48](https://github.com/ulbrich-media/taily/commit/5149b488d893407886466380501df0471861d070))
* **tiervermittlung:** current country added for the export ([#284](https://github.com/ulbrich-media/taily/issues/284)) ([4f01a39](https://github.com/ulbrich-media/taily/commit/4f01a3901eaa3408559215e1bd1927094d3bf5b2))

# [0.14.0](https://github.com/ulbrich-media/taily/compare/v0.13.0...v0.14.0) (2026-11-19)


### Bug Fixes

* **auth:** load profile before admin route guards on direct load ([#280](https://github.com/ulbrich-media/taily/issues/280)) ([4e4ebe9](https://github.com/ulbrich-media/taily/commit/4e4ebe9d0e844017278e926c868757bca6216412))


### Features

* **auth:** redirect to login with notice when session expires ([#259](https://github.com/ulbrich-media/taily/issues/259)) ([47d51f2](https://github.com/ulbrich-media/taily/commit/47d51f2d1d9eb044fbb9c4f12b5955539fec1b8a))
* **tiervermittlung:** export to tiervermittlung.de added ([#277](https://github.com/ulbrich-media/taily/issues/277)) ([5c9cf24](https://github.com/ulbrich-media/taily/commit/5c9cf2468463c5a1ddd47d1a4a8487da82f4bc3b))

# [0.13.0](https://github.com/ulbrich-media/taily/compare/v0.12.0...v0.13.0) (2026-10-30)


### Features

* **frontend:** persist card/table choice of list views ([#218](https://github.com/ulbrich-media/taily/issues/218)) ([129222d](https://github.com/ulbrich-media/taily/commit/129222d2373f961dcdfe25f27dc7558fb6c94463))
* **lists:** add pager, cards and toolbar to remaining list views ([#215](https://github.com/ulbrich-media/taily/issues/215)) ([1d3470d](https://github.com/ulbrich-media/taily/commit/1d3470d9c8a63e74dffc1d94389e7d6db42c823a))
* **users:** resend invitation for users who never logged in ([#219](https://github.com/ulbrich-media/taily/issues/219)) ([5531dd3](https://github.com/ulbrich-media/taily/commit/5531dd3a91a6c0d6f6b37c26c2996a316182f56b))

# [0.12.0](https://github.com/ulbrich-media/taily/compare/v0.11.0...v0.12.0) (2026-10-15)


### Bug Fixes

* **api:** pin stateful domain and frontend URL in phpunit.xml ([7a9aa2f](https://github.com/ulbrich-media/taily/commit/7a9aa2fa2dea786a8b77b641b993675a8a6d908e))
* **dev:** disable Mutagen for worktree DDEV projects ([539976e](https://github.com/ulbrich-media/taily/commit/539976e21054941009eab7d4bf94d84d4a3b6744))
* **frontend:** keep scroll position when opening or closing dialogs ([#201](https://github.com/ulbrich-media/taily/issues/201)) ([8292bae](https://github.com/ulbrich-media/taily/commit/8292bae117872a124b9de5d210e0c53588faad7b))


### Features

* **adoptions:** filters, sorting, search and pagination added ([#199](https://github.com/ulbrich-media/taily/issues/199)) ([5f3c950](https://github.com/ulbrich-media/taily/commit/5f3c950a5a0edf6382b125fb7417c65751c5bd48))
* **animals:** paginate, filter, search and sort the animal list API ([#205](https://github.com/ulbrich-media/taily/issues/205)) ([0f8be33](https://github.com/ulbrich-media/taily/commit/0f8be3340fea63d8e05f92ba2a487a29df45c83a))
* **animals:** rebuild animal list with filters, search, sort and paging ([#207](https://github.com/ulbrich-media/taily/issues/207)) ([b2cfd11](https://github.com/ulbrich-media/taily/commit/b2cfd116b91338c9f26232322a2970c551566c65))
* **list-filters:** add personalised and archive preset filters ([#210](https://github.com/ulbrich-media/taily/issues/210)) ([3852b2b](https://github.com/ulbrich-media/taily/commit/3852b2bc134a328df8dd08dfc3129e7d82351fe6))
* **people:** paginate, filter, search and sort the people list ([#211](https://github.com/ulbrich-media/taily/issues/211)) ([53d55e5](https://github.com/ulbrich-media/taily/commit/53d55e546b79f7098477578a4da3a94f400ad71b))
* **users:** link a user to an optional person ([#204](https://github.com/ulbrich-media/taily/issues/204)) ([589cf7e](https://github.com/ulbrich-media/taily/commit/589cf7e4eeee228c2c755101be8930dbcc3c4d28))

# [0.11.0](https://github.com/ulbrich-media/taily/compare/v0.10.1...v0.11.0) (2026-10-12)


### Bug Fixes

* auth config structure improved ([#141](https://github.com/ulbrich-media/taily/issues/141)) ([132fe2b](https://github.com/ulbrich-media/taily/commit/132fe2bfc7fdbf6b2d16593a381cfadf6398d602))
* **contract:** harden audit trail with identity snapshots and actor tracking ([#176](https://github.com/ulbrich-media/taily/issues/176)) ([14a8d3a](https://github.com/ulbrich-media/taily/commit/14a8d3a180366c09804af0a7d6f6b479d8cc93f0))
* **contract:** security hardening pass for public signing/inspection endpoints ([#173](https://github.com/ulbrich-media/taily/issues/173)) ([fbb4872](https://github.com/ulbrich-media/taily/commit/fbb48727b1b911ea3357efb11d43df39fb0cdb0f)), closes [docs/features/contract.md#access-and-security](https://github.com/docs/features/contract.md/issues/access-and-security)


### Features

* **contract:** add scheduled reminder emails and expiry for signing links ([#171](https://github.com/ulbrich-media/taily/issues/171)) ([d6eccf5](https://github.com/ulbrich-media/taily/commit/d6eccf5f2ee3ae48c4ab6be1a76666158edcb6a6))
* **contract:** adoption with digital contract locked from manual edits and UI improved  ([#196](https://github.com/ulbrich-media/taily/issues/196)) ([2df58aa](https://github.com/ulbrich-media/taily/commit/2df58aa49ce87d3c5b543b93c6de8bca4346f424))
* **contract:** enrich default template with photo, branding, and more data ([#181](https://github.com/ulbrich-media/taily/issues/181)) ([584452f](https://github.com/ulbrich-media/taily/commit/584452f51de8483c67c4b5c6697b85a2e0ed96e2))
* **contract:** implement native contract signing flow (start, sign, complete) ([#168](https://github.com/ulbrich-media/taily/issues/168)) ([6b2a819](https://github.com/ulbrich-media/taily/commit/6b2a8192178502d434b04a78de8bc1befe10a9c6)), closes [#156](https://github.com/ulbrich-media/taily/issues/156) [#156](https://github.com/ulbrich-media/taily/issues/156)
* **contract:** lay backend groundwork for native contract signing ([#167](https://github.com/ulbrich-media/taily/issues/167)) ([ccc8d9d](https://github.com/ulbrich-media/taily/commit/ccc8d9d4fb242c5bcf12c0a0495726d9b00001ae)), closes [#155](https://github.com/ulbrich-media/taily/issues/155)
* **contract:** let a mediator cancel an in-progress native signing process ([#170](https://github.com/ulbrich-media/taily/issues/170)) ([4835455](https://github.com/ulbrich-media/taily/commit/4835455e576123c5c9ddb73f5dc751d18a767ea3)), closes [#167](https://github.com/ulbrich-media/taily/issues/167) [#157](https://github.com/ulbrich-media/taily/issues/157)
* **contract:** let a mediator resend a native signing invite ([#172](https://github.com/ulbrich-media/taily/issues/172)) ([446e144](https://github.com/ulbrich-media/taily/commit/446e1444fccc696db27eebb0b1ae67274c4218e8)), closes [#160](https://github.com/ulbrich-media/taily/issues/160)
* **contract:** preview endpoint for contract added ([#179](https://github.com/ulbrich-media/taily/issues/179)) ([8a9810c](https://github.com/ulbrich-media/taily/commit/8a9810cf36683ccbbd91487ac36eec922a1210b8))
* **contract:** preview endpoint for contract added ([#182](https://github.com/ulbrich-media/taily/issues/182)) ([76da3e8](https://github.com/ulbrich-media/taily/commit/76da3e819f19e9092b4d6dfd8bbab33db5e93992))
* **contracts:** generate a pre-filled Schutzvertrag PDF from a template ([#166](https://github.com/ulbrich-media/taily/issues/166)) ([a8acf36](https://github.com/ulbrich-media/taily/commit/a8acf363cb6c6b6f607704e50971ae3afba6ba65))
* signatures and audit trail moved to their own page ([#178](https://github.com/ulbrich-media/taily/issues/178)) ([6be14f7](https://github.com/ulbrich-media/taily/commit/6be14f75fcdfcc96ed76642da9d5344f1740cf90))
* **ui:** adoption status and tables improved ([#193](https://github.com/ulbrich-media/taily/issues/193)) ([d8753aa](https://github.com/ulbrich-media/taily/commit/d8753aab1321f19d12b1eb1702fcf4c2976e34b2))

## [0.10.1](https://github.com/ulbrich-media/taily/compare/v0.10.0...v0.10.1) (2026-08-09)


### Bug Fixes

* passkey issues resolved for distribution package ([d309bc8](https://github.com/ulbrich-media/taily/commit/d309bc84a03782a8f199bac49c1ee5fd84d6705f))

# [0.10.0](https://github.com/ulbrich-media/taily/compare/v0.9.0...v0.10.0) (2026-07-30)


### Features

* **animals:** add reserved flag for published animals ([#129](https://github.com/ulbrich-media/taily/issues/129)) ([3b8d4ce](https://github.com/ulbrich-media/taily/commit/3b8d4ce5d87e67ad043d42c2ef25784d2ffd6516)), closes [#128](https://github.com/ulbrich-media/taily/issues/128)

# [0.9.0](https://github.com/ulbrich-media/taily/compare/v0.8.1...v0.9.0) (2026-07-22)


### Bug Fixes

* missing command registration added ([4516fde](https://github.com/ulbrich-media/taily/commit/4516fde00ae56c258a59803601bb702ba3ea0490))
* missing mail resource publish added ([11c5b89](https://github.com/ulbrich-media/taily/commit/11c5b8972d48c9813d90f62d306d17033ce98843))


### Features

* **animals:** show publish status badge in animals table ([#118](https://github.com/ulbrich-media/taily/issues/118)) ([e67f120](https://github.com/ulbrich-media/taily/commit/e67f120e407025721ccf6b7b26dd18f77dd62579))

## [0.8.1](https://github.com/ulbrich-media/taily/compare/v0.8.0...v0.8.1) (2026-07-14)


### Bug Fixes

* sort people and animals lists by creation date descending ([#109](https://github.com/ulbrich-media/taily/issues/109)) ([d2ff9dc](https://github.com/ulbrich-media/taily/commit/d2ff9dcc702ed96a7c4a2b20cc6d33cb9596daa2))

# [0.8.0](https://github.com/ulbrich-media/taily/compare/v0.7.2...v0.8.0) (2026-07-13)


### Bug Fixes

* account security hardening for remember-me, invitations and user list ([#106](https://github.com/ulbrich-media/taily/issues/106)) ([0166d94](https://github.com/ulbrich-media/taily/commit/0166d9429fed7b20f7a122e2f08e14af8acddea8))
* profile page stripped of unused functionality ([#107](https://github.com/ulbrich-media/taily/issues/107)) ([869f5b1](https://github.com/ulbrich-media/taily/commit/869f5b13a5acc3f960b61b899aab5c2e90d0c6d7))
* security page layout and wording improved ([182d23c](https://github.com/ulbrich-media/taily/commit/182d23cc6d3fb3d7fbfe419350e9e3d011c7f0f7))


### Features

* "Stay logged in" checkbox added to login ([#103](https://github.com/ulbrich-media/taily/issues/103)) ([df29678](https://github.com/ulbrich-media/taily/commit/df29678f0f02d84b85728c48da3679114d85cb6d))
* 2FA status and account creation date added to user list ([#96](https://github.com/ulbrich-media/taily/issues/96)) ([c2ebabe](https://github.com/ulbrich-media/taily/commit/c2ebabe70b574439fcbfd44299ae3d356190a202))
* active sessions management added ([#108](https://github.com/ulbrich-media/taily/issues/108)) ([0f2e40d](https://github.com/ulbrich-media/taily/commit/0f2e40de0881d094957bb93294f106575f1cd92d))
* migrate authentication to Laravel Fortify; includes password change and reset ([#92](https://github.com/ulbrich-media/taily/issues/92)) ([571f14a](https://github.com/ulbrich-media/taily/commit/571f14ab6a6448bd022656c8136f47dffe48cf1a))
* passkey (WebAuthn) authentication added ([#99](https://github.com/ulbrich-media/taily/issues/99)) ([abffe3a](https://github.com/ulbrich-media/taily/commit/abffe3ab0afecd047b98a915f181e7feb8f4c755))
* security settings consolidated into one security page ([#95](https://github.com/ulbrich-media/taily/issues/95)) ([b45f14b](https://github.com/ulbrich-media/taily/commit/b45f14b5bc105caf2de2648ed3c3c92855dcc6fd))
* send security notification emails for account changes ([#105](https://github.com/ulbrich-media/taily/issues/105)) ([0e05523](https://github.com/ulbrich-media/taily/commit/0e055231b867a9abd556c6afcc6a1195b70a0526))
* status flags and inspection list improved  ([#87](https://github.com/ulbrich-media/taily/issues/87)) ([0cebed3](https://github.com/ulbrich-media/taily/commit/0cebed33e3c9f33e64ecf486d897833256a4ea14))
* taily-branded mail templates added ([#104](https://github.com/ulbrich-media/taily/issues/104)) ([f26411c](https://github.com/ulbrich-media/taily/commit/f26411c82f0c248f0df0c40ff6384a4f827773d6))
* two-factor authentication (TOTP) added ([#94](https://github.com/ulbrich-media/taily/issues/94)) ([622c0c8](https://github.com/ulbrich-media/taily/commit/622c0c85ffafa12af04d2c20dac3ba705d561133))

## [0.7.2](https://github.com/ulbrich-media/taily/compare/v0.7.1...v0.7.2) (2026-07-09)


### Bug Fixes

* frontend env issues resolved ([32cd32f](https://github.com/ulbrich-media/taily/commit/32cd32f00ea59cf844ed24614cd40f121ee6bad3))
* service provider registration enabled ([d87cceb](https://github.com/ulbrich-media/taily/commit/d87cceb56baa08ce662035522a6482e9e7c93d98))

## [0.7.1](https://github.com/ulbrich-media/taily/compare/v0.7.0...v0.7.1) (2026-06-27)


### Bug Fixes

* missing media library registration added ([057c16c](https://github.com/ulbrich-media/taily/commit/057c16c2bdfa5fbf1394c7b9f12f2f9f882c4271))

# [0.7.0](https://github.com/ulbrich-media/taily/compare/v0.6.0...v0.7.0) (2026-06-27)


### Bug Fixes

* missing filesystem registration added ([9b7014f](https://github.com/ulbrich-media/taily/commit/9b7014fdffdf2beef720634fefd65fa0ef19be4a))


### Features

* dynamic page titles added ([#79](https://github.com/ulbrich-media/taily/issues/79)) ([7b99cbe](https://github.com/ulbrich-media/taily/commit/7b99cbe4e9964a64dc76c357d321cc2a9faa95e6))
* form detail page rebuild ([#74](https://github.com/ulbrich-media/taily/issues/74)) ([060fc41](https://github.com/ulbrich-media/taily/commit/060fc41fb094660b6f727734593b5c7b32a0d576))

# [0.6.0](https://github.com/ulbrich-media/taily/compare/v0.5.0...v0.6.0) (2026-06-21)


### Bug Fixes

* pre inspection pages moved into person detail page ([#72](https://github.com/ulbrich-media/taily/issues/72)) ([ce8d656](https://github.com/ulbrich-media/taily/commit/ce8d6561e8958e46bcf48b2c113aaa1f79bdfdbb))
* redesign issues resolved ([#70](https://github.com/ulbrich-media/taily/issues/70)) ([296f46e](https://github.com/ulbrich-media/taily/commit/296f46e67a11bfa946400e0f76d9547524f1c137))


### Features

* dynamic form handling for pre-inspections implemented ([#56](https://github.com/ulbrich-media/taily/issues/56)) ([dcbc956](https://github.com/ulbrich-media/taily/commit/dcbc95668bd2586adb9c9314be5ed6ccce1980c1))
* headline markers added and headlines synced ([#69](https://github.com/ulbrich-media/taily/issues/69)) ([c0ef9f4](https://github.com/ulbrich-media/taily/commit/c0ef9f4b3e875e9fd43479e2dd7a3ca64f84dc85))

# [0.5.0](https://github.com/ulbrich-media/taily/compare/v0.4.0...v0.5.0) (2026-06-20)


### Bug Fixes

* lazy loading enabled for images ([#63](https://github.com/ulbrich-media/taily/issues/63)) ([c17fecf](https://github.com/ulbrich-media/taily/commit/c17fecf86f9a1835bbfeeba66e2e82d1d9893614))


### Features

* transport management for animal adoptions implemented ([#54](https://github.com/ulbrich-media/taily/issues/54)) ([4ffa1fc](https://github.com/ulbrich-media/taily/commit/4ffa1fc742c0fdc8830058685cf59f0a93ee2ca7))
* **ui:** alert dialog enforced ([#62](https://github.com/ulbrich-media/taily/issues/62)) ([ca1e6d7](https://github.com/ulbrich-media/taily/commit/ca1e6d780d8b688a3628e54534f71b316d30bef7))
* **ui:** breadcrumbs implemented ([#61](https://github.com/ulbrich-media/taily/issues/61)) ([a812edc](https://github.com/ulbrich-media/taily/commit/a812edc7b26cc1b189a0a800aa0d7ff226d2cee9))
* **ui:** redesign implemented ([#60](https://github.com/ulbrich-media/taily/issues/60)) ([e30712d](https://github.com/ulbrich-media/taily/commit/e30712dee4945ef9835757fffe255fe7fba90469))

# [0.4.0](https://github.com/ulbrich-media/taily/compare/v0.3.0...v0.4.0) (2026-05-28)


### Features

* contract file management added to adoption ([#39](https://github.com/ulbrich-media/taily/issues/39)) ([bf24e8e](https://github.com/ulbrich-media/taily/commit/bf24e8ea980f18790d886ed4758eb8b1fdeda054))

# [0.3.0](https://github.com/ulbrich-media/taily/compare/v0.2.1...v0.3.0) (2026-05-14)


### Bug Fixes

* single checkbox removed in favour of switch  ([#37](https://github.com/ulbrich-media/taily/issues/37)) ([23e5f8d](https://github.com/ulbrich-media/taily/commit/23e5f8d5999597bf6e9ba5a77b2b42de04f03727))
* some animal fields moved and renamed ([#36](https://github.com/ulbrich-media/taily/issues/36)) ([b4b48c6](https://github.com/ulbrich-media/taily/commit/b4b48c6e57baa4dc1f254f2b76b4f732f9aa0e6b))
* token trait issues resolved ([#32](https://github.com/ulbrich-media/taily/issues/32)) ([772c0f5](https://github.com/ulbrich-media/taily/commit/772c0f51879f4443a40603cbc34725a7c70c357d))


### Features

* adoption process to use status-based workflow ([#33](https://github.com/ulbrich-media/taily/issues/33)) ([e12d144](https://github.com/ulbrich-media/taily/commit/e12d1447a837f05dda61957937e2c1da1257ae4f))

## [0.2.1](https://github.com/ulbrich-media/taily/compare/v0.2.0...v0.2.1) (2026-05-03)


### Bug Fixes

* broken organization links fixed ([e1c60f1](https://github.com/ulbrich-media/taily/commit/e1c60f1c4c7c5ed5c7e3209b25b2b4f037cd63f0))

# [0.2.0](https://github.com/ulbrich-media/taily/compare/v0.1.3...v0.2.0) (2026-05-03)


### Bug Fixes

* profile picture handling fixed ([f446554](https://github.com/ulbrich-media/taily/commit/f446554815b074c3bf9d238ff731e63579e7d30d))
* public api updated to match current animal structure; public media added ([#27](https://github.com/ulbrich-media/taily/issues/27)) ([e2e6a12](https://github.com/ulbrich-media/taily/commit/e2e6a12c11ea6020fc2f31f3f57d5b906d7ba7aa))
* **ui:** avatars unified ([987a063](https://github.com/ulbrich-media/taily/commit/987a0632e50451d466b5e1ae2109d7bc20f0f8a1))


### Features

* animal trait fields added for compatibility and personality traits ([#22](https://github.com/ulbrich-media/taily/issues/22)) ([aef757a](https://github.com/ulbrich-media/taily/commit/aef757af47c47e8a8a83de950a8247381144022c))
* animal weight, size, and publication fields added ([#21](https://github.com/ulbrich-media/taily/issues/21)) ([4c10739](https://github.com/ulbrich-media/taily/commit/4c107396c75eff9caf5e1a9da0407c4c10601088))
* health conditions removed in favour of separate vaccinations and medical tests ([#13](https://github.com/ulbrich-media/taily/issues/13)) ([fb2924e](https://github.com/ulbrich-media/taily/commit/fb2924ee5f9541ff9a9821a854a28d9f06a7e5c5)), closes [#12](https://github.com/ulbrich-media/taily/issues/12)
* lightbox added to media gallery ([#24](https://github.com/ulbrich-media/taily/issues/24)) ([d846ebd](https://github.com/ulbrich-media/taily/commit/d846ebd75acd9ed291bd36d20f5eb4f58cb908b1))
* static OpenAPI spec file added ([#26](https://github.com/ulbrich-media/taily/issues/26)) ([8f90e1f](https://github.com/ulbrich-media/taily/commit/8f90e1fcbd2cc6df67184aad7495aec9c64843a1))
* video support added to animal media gallery ([#14](https://github.com/ulbrich-media/taily/issues/14)) ([67994ee](https://github.com/ulbrich-media/taily/commit/67994ee80c71ef684f84dae1c25cad5e12bc9dc2))

## [0.1.3](https://github.com/ulbrich-media/taily/compare/v0.1.2...v0.1.3) (2026-04-20)


### Bug Fixes

* namespace and provider issues resolved ([#10](https://github.com/ulbrich-media/taily/issues/10)) ([2cbce5f](https://github.com/ulbrich-media/taily/commit/2cbce5fed5f5797e95229b69ddc81bac9e9db318))

## [0.1.2](https://github.com/ulbrich-media/taily/compare/v0.1.1...v0.1.2) (2026-04-19)


### Bug Fixes

* hardcoded ddev url removed ([ddaa5cf](https://github.com/ulbrich-media/taily/commit/ddaa5cfa3322146ce1f305d6dc50b67a65e36337))

## [0.1.1](https://github.com/ulbrich-media/taily/compare/v0.1.0...v0.1.1) (2026-04-19)


### Bug Fixes

* release asset target fixed ([e730e4f](https://github.com/ulbrich-media/taily/commit/e730e4fb56703fd670586236237eb80b3b67004a))

# [0.1.0](https://github.com/ulbrich-media/taily/compare/v0.0.0...v0.1.0) (2026-04-19)


### Features

* initial project setup ([1dab170](https://github.com/ulbrich-media/taily/commit/1dab170f8b4e6d2e4fd1b5889fde35bb57c3056e))
