// Some Nest libraries are still CommonJS. Jest can only load them once Nest itself, which is an
// ES module, has finished loading.
import '@nestjs/common';
import '@nestjs/core';
