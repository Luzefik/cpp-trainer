// Визначає сегмент, у якому лежить адреса, назвами секцій ELF з курсу.
// macOS / Mach-O: __TEXT,__text -> Text; __TEXT,__cstring/__const, __DATA_CONST -> ReadOnly Data;
// __DATA,__data -> Data; __DATA,__bss/__common -> BSS; зона malloc -> Heap; поруч зі стеком main -> Stack.
// Linux / ELF: відображення самої програми з /proc/self/maps (r-x -> Text, r-- -> ReadOnly Data),
// [__data_start, edata) -> Data, [__bss_start, end) -> BSS, [heap] і анонімні rw -> Heap, [stack] -> Stack.
#pragma once
#include <cstdint>
#ifdef __linux__
#include <cstdio>
#include <cstring>
#include <unistd.h>
extern "C" char __data_start, edata, __bss_start, end;
inline const void* where_stack_ref = nullptr;
inline const char* where(const void* p) {
    auto a = reinterpret_cast<std::uintptr_t>(p);
    if (a >= reinterpret_cast<std::uintptr_t>(&__data_start) && a < reinterpret_cast<std::uintptr_t>(&edata)) return "Data";
    if (a >= reinterpret_cast<std::uintptr_t>(&__bss_start) && a < reinterpret_cast<std::uintptr_t>(&end)) return "BSS";
    char exe[4096] = {};
    if (readlink("/proc/self/exe", exe, sizeof exe - 1) < 0) return "?";
    FILE* f = std::fopen("/proc/self/maps", "r");
    if (!f) return "?";
    char line[4096];
    const char* res = "?";
    while (std::fgets(line, sizeof line, f)) {
        unsigned long lo = 0, hi = 0;
        char perm[8] = {}, path[4096] = {};
        if (std::sscanf(line, "%lx-%lx %7s %*s %*s %*s %4095[^\n]", &lo, &hi, perm, path) < 3) continue;
        if (a < lo || a >= hi) continue;
        if (!std::strcmp(path, exe)) res = perm[2] == 'x' ? "Text" : perm[1] == 'w' ? "Data" : "ReadOnly Data";
        else if (!std::strcmp(path, "[stack]")) res = "Stack";
        else if (!std::strcmp(path, "[heap]") || (path[0] == 0 && perm[1] == 'w')) res = "Heap";
        break;
    }
    std::fclose(f);
    return res;
}
#else
#include <mach-o/getsect.h>
#include <mach-o/ldsyms.h>
#include <malloc/malloc.h>
#include <mach/mach.h>
#include <mach/mach_vm.h>
inline const void* where_stack_ref = nullptr;
inline bool where_in(const void* p, const char* seg, const char* sect) {
    unsigned long size = 0;
    auto* base = getsectiondata(&_mh_execute_header, seg, sect, &size);
    auto a = reinterpret_cast<std::uintptr_t>(p);
    auto b = reinterpret_cast<std::uintptr_t>(base);
    return base && a >= b && a < b + size;
}
// Адреса всередині регіону, який виділив malloc (зокрема не початок блоку: &p->field).
inline bool where_heap(const void* p) {
    if (malloc_zone_from_ptr(p)) return true;
    mach_vm_address_t addr = reinterpret_cast<mach_vm_address_t>(p);
    mach_vm_size_t size = 0;
    natural_t depth = 1;
    vm_region_submap_info_data_64_t info;
    mach_msg_type_number_t cnt = VM_REGION_SUBMAP_INFO_COUNT_64;
    if (mach_vm_region_recurse(mach_task_self(), &addr, &size, &depth, reinterpret_cast<vm_region_recurse_info_t>(&info), &cnt) != KERN_SUCCESS) return false;
    if (addr > reinterpret_cast<mach_vm_address_t>(p)) return false;
    unsigned t = info.user_tag;
    return t == VM_MEMORY_MALLOC || t == VM_MEMORY_MALLOC_SMALL || t == VM_MEMORY_MALLOC_LARGE || t == VM_MEMORY_MALLOC_HUGE || t == VM_MEMORY_MALLOC_TINY || t == VM_MEMORY_MALLOC_NANO || t == VM_MEMORY_MALLOC_MEDIUM;
}
inline const char* where(const void* p) {
    if (where_in(p, "__TEXT", "__text")) return "Text";
    if (where_in(p, "__TEXT", "__cstring") || where_in(p, "__TEXT", "__const") || where_in(p, "__DATA_CONST", "__const")) return "ReadOnly Data";
    if (where_in(p, "__DATA", "__data")) return "Data";
    if (where_in(p, "__DATA", "__bss") || where_in(p, "__DATA", "__common")) return "BSS";
    if (where_heap(p)) return "Heap";
    auto a = reinterpret_cast<std::intptr_t>(p);
    auto s = reinterpret_cast<std::intptr_t>(where_stack_ref);
    if (s && a > s - (1 << 20) && a < s + (1 << 20)) return "Stack";
    return "?";
}
#endif
